import { useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, CircleCheck, Copy, Globe, Link2, Plus } from 'lucide-react';
import QrCodeButton from '../components/QrCodeButton';
import SiteIcon from '../components/SiteIcon';
import Layout from '../components/Layout';
import api from '../services/api';
import { aliasProblem } from '../services/alias';
import { destinationParts, linkBase, shortLinkUrl, validDestination } from '../services/links';
import '../styles/createUrl.css';

const displayBase = linkBase.replace(/^https?:\/\//, '');

function LinkPreview({ destination, url, alias }) {
  const short = url || (alias ? shortLinkUrl(alias) : linkBase + '/••••••');
  const { hostname, path } = destinationParts(destination);
  const label = destination ? hostname + path : 'Your website';
  return (
    <aside className="draft-preview" aria-label="Link preview">
      <h2>{url ? 'Your link' : 'Live preview'}</h2>
      <div className="draft-route">
        <div className="draft-site">
          {destination ? <SiteIcon hostname={hostname} /> : <Globe aria-hidden="true" />}
          <div><span>Destination</span><strong title={label}>{label}</strong></div>
        </div>
        <div className="draft-site">
          <Link2 aria-hidden="true" />
          <div>
            <span>Short URL</span>
            <strong title={short}>{short.replace(/^https?:\/\//, '')}</strong>
          </div>
        </div>
      </div>
      <p>{url ? 'Opening the short link counts as a click.' : alias
        ? 'Linkly checks availability when you create the link.'
        : 'Leave the alias blank for an automatic short code.'}</p>
    </aside>
  );
}

function CreateForm({ inputRef, onCreated, initialUrl }) {
  const [destination, setDestination] = useState(initialUrl);
  const [preview, setPreview] = useState(initialUrl);
  const aliasRef = useRef(null);
  const [draftAlias, setDraftAlias] = useState('');
  const [conflict, setConflict] = useState('');
  const [aliasTouched, setAliasTouched] = useState(false);
  const alias = draftAlias.trim();
  const problem = aliasProblem(alias);
  const aliasError = conflict || (aliasTouched ? problem : '');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const submit = async (event) => {
    event.preventDefault();
    if (submitting) return;

    const originalUrl = destination.trim();
    if (!validDestination(inputRef.current)) {
      setError('Enter a valid URL starting with https:// or http://.');
      inputRef.current.focus();
      return;
    }

    if (problem) {
      setAliasTouched(true);
      aliasRef.current.focus();
      return;
    }

    setSubmitting(true);
    setConflict('');
    setError('');
    try {
      const payload = alias ? { originalUrl, alias } : { originalUrl };
      const { data } = await api.post('/urls', payload);
      const code = data?.data?.shortUrl;
      if (typeof code !== 'string' || !code.trim()) {
        setError('No short link was returned. Check your links before trying again.');
        return;
      }
      onCreated({ originalUrl, shortUrl: shortLinkUrl(code) });
    } catch (err) {
      if (alias && err.response?.status === 409) {
        setConflict('That alias is taken. Choose another or leave it blank.');
        aliasRef.current?.focus();
        aliasRef.current?.select();
      } else {
        setError(err.response?.data?.message || 'Could not create the link. Check your connection and try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="draft-card">
      <form onSubmit={submit} noValidate aria-busy={submitting}>
        <h1>Create a short link</h1>
        <div>
          <label htmlFor="destination">Destination URL</label>
          <input ref={inputRef} id="destination" type="url" required autoFocus autoCapitalize="none"
            spellCheck={false} placeholder="https://example.com/your-long-url" value={destination}
            readOnly={submitting} aria-invalid={!!error} aria-describedby="destination-help"
            onChange={event => {
              const field = event.target;
              setDestination(field.value);
              setPreview(validDestination(field) ? field.value.trim() : '');
              setError('');
            }}
            onBlur={() => {
              if (destination.trim() && !preview) setError('Enter a valid URL starting with https:// or http://.');
            }} />
          <p id="destination-help" role={error ? 'alert' : undefined}>
            {error || (preview ? <><CircleCheck size={16} />Valid URL format</> : 'Start the address with https:// or http://')}
          </p>
        </div>
        <div className="draft-alias">
          <label htmlFor="custom-alias">Custom alias <span>(optional)</span></label>
          <div className="alias-input">
            <span aria-hidden="true" title={displayBase}>{displayBase}/</span>
            <input ref={aliasRef} id="custom-alias" name="alias" placeholder="myresume" value={draftAlias}
              autoComplete="off" autoCapitalize="none" spellCheck={false} readOnly={submitting}
              aria-invalid={!!aliasError} aria-describedby="alias-help"
              onChange={event => { setDraftAlias(event.target.value); setConflict(''); }}
              onBlur={() => setAliasTouched(true)} />
          </div>
          <p id="alias-help" role={aliasError ? 'alert' : undefined}>
            {aliasError || '3–10 characters. Letters, numbers, hyphens and underscores. Case-sensitive.'}
          </p>
        </div>
        <div className="draft-actions">
          <Link to="/dashboard">Cancel</Link>
          <button type="submit" disabled={submitting}>
            {submitting ? 'Creating…' : 'Create short link'} <ArrowRight size={17} aria-hidden="true" />
          </button>
        </div>
      </form>
      <LinkPreview destination={preview} alias={problem || conflict ? '' : alias} />
    </section>
  );
}

function CreatedLink({ link, onReset }) {
  const [copyStatus, setCopyStatus] = useState('idle');
  const shortLinkRef = useRef(null);

  const copyLink = async () => {
    setCopyStatus('copying');
    try {
      await navigator.clipboard.writeText(link.shortUrl);
      setCopyStatus('copied');
    } catch {
      shortLinkRef.current?.select();
      setCopyStatus('failed');
    }
  };

  return (
    <section className="draft-card">
      <div className="draft-success">
        <h1 role="status"><CircleCheck aria-hidden="true" />Your short link is ready</h1>
        <div>
          <label htmlFor="short-link">Short link</label>
          <div className="draft-output">
            <input ref={shortLinkRef} id="short-link" value={link.shortUrl}
              readOnly onFocus={event => event.target.select()} onClick={event => event.target.select()} />
            <button type="button" onClick={copyLink} disabled={copyStatus === 'copying'} aria-live="polite">
              {copyStatus === 'copied' ? <Check size={17} /> : <Copy size={17} />}
              {copyStatus === 'copying' ? 'Copying…' : copyStatus === 'copied' ? 'Copied!' : 'Copy link'}
            </button>
          </div>
          {copyStatus === 'failed' && <p role="alert">Could not copy automatically. Copy the selected link manually.</p>}
          <div className="draft-share">
            <a href={link.shortUrl} target="_blank" rel="noopener noreferrer">
              Open short link <ArrowUpRight aria-hidden="true" size={16} />
            </a>
            <QrCodeButton url={link.shortUrl} />
          </div>
        </div>
        <div><strong>Destination URL</strong><p>{link.originalUrl}</p></div>
        <div className="draft-actions">
          <Link to="/history">View all links</Link>
          <button type="button" onClick={onReset}><Plus size={18} />Create another</button>
        </div>
      </div>
      <LinkPreview destination={link.originalUrl} url={link.shortUrl} />
    </section>
  );
}

export default function CreateUrl() {
  const { state } = useLocation();
  const [initialUrl, setInitialUrl] = useState(() => {
    const candidate = state?.pendingUrl;
    return typeof candidate === 'string' && /^https?:\/\//i.test(candidate) && URL.canParse(candidate)
      ? candidate : '';
  });
  const [link, setLink] = useState(null);
  const inputRef = useRef(null);

  const startNew = () => {
    setInitialUrl('');
    setLink(null);
    inputRef.current?.focus();
  };

  return (
    <Layout onCreateNew={startNew}>
      <div className="create-link-page">
        <Link to="/history" className="create-link-back"><ArrowLeft size={16} /> All links</Link>
        {link ? (
          <CreatedLink link={link} onReset={startNew} />
        ) : (
          <CreateForm initialUrl={initialUrl} inputRef={inputRef} onCreated={setLink} />
        )}
      </div>
    </Layout>
  );
}
