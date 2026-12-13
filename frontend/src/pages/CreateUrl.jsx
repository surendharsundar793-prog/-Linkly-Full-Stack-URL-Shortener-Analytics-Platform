import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import api, { BACKEND_ROOT_URL } from '../services/api';
import '../styles/createUrl.css';

const linkBase = new URL(BACKEND_ROOT_URL || '/', window.location.origin).href.replace(/\/$/, '');

function CreateForm({ inputRef, onCreated }) {
  const [destination, setDestination] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const submit = async (event) => {
    event.preventDefault();
    if (submitting) return;

    const originalUrl = destination.trim();
    const hasHttpHost = /^https?:\/\/[^/?#\\]/i.test(originalUrl);
    if (!hasHttpHost || /\s/.test(originalUrl) || !inputRef.current.validity.valid) {
      setError('Enter a valid URL starting with https:// or http://.');
      inputRef.current.focus();
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const { data } = await api.post('/urls', { originalUrl });
      const code = data?.data?.shortUrl;
      if (typeof code !== 'string' || !code.trim()) {
        setError('No short link was returned. Check your links before trying again.');
        return;
      }
      onCreated({ originalUrl, shortUrl: linkBase + '/' + encodeURIComponent(code) });
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create the link. Check your connection and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="create-link-card" onSubmit={submit} noValidate aria-busy={submitting}>
      <div className="create-link-heading">
        <span className="create-link-icon" aria-hidden="true">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M10 13a5 5 0 0 0 7 .5l4-4a5 5 0 0 0-7-7l-2 2M14 11a5 5 0 0 0-7-.5l-4 4a5 5 0 0 0 7 7l2-2" />
          </svg>
        </span>
        <h1>Create a short link</h1>
      </div>

      <div>
        <label className="url-input-label" htmlFor="destination">Destination URL</label>
        <input
          ref={inputRef}
          className="url-input"
          id="destination"
          type="url"
          required
          autoFocus
          autoCapitalize="none"
          spellCheck={false}
          placeholder="https://example.com/your-long-url"
          value={destination}
          readOnly={submitting}
          aria-describedby={error ? 'create-link-error' : 'destination-help'}
          onChange={(event) => {
            setDestination(event.target.value);
            setError('');
          }}
        />
        {error ? (
          <p className="create-link-error" id="create-link-error" role="alert">{error}</p>
        ) : (
          <p id="destination-help">Start the address with https:// or http://</p>
        )}
      </div>

      <div>
        <span className="url-input-label">Short link preview</span>
        <div className="create-link-preview">
          <span>{linkBase.replace(/^https?:\/\//, '')}/</span>
          <span className="create-link-code">Auto-generated code</span>
        </div>
      </div>

      <div className="create-link-actions">
        <Link to="/dashboard">Cancel</Link>
        <button className="create-bitly-btn" type="submit" disabled={submitting}>
          {submitting ? 'Creating…' : 'Create short link'}
        </button>
      </div>
    </form>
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
    <section className="create-link-card">
      <div className="create-link-heading" role="status">
        <span className="create-link-icon ready" aria-hidden="true">✓</span>
        <h1>Your short link is ready</h1>
      </div>
      <div>
        <label className="url-input-label" htmlFor="short-link">Short link</label>
        <div className="create-link-output">
          <input ref={shortLinkRef} className="url-input" id="short-link" value={link.shortUrl}
            readOnly onFocus={(event) => event.target.select()} />
          <button className="create-bitly-btn" type="button" onClick={copyLink}
            disabled={copyStatus === 'copying'} aria-live="polite">
            {copyStatus === 'copying' ? 'Copying…' : copyStatus === 'copied' ? 'Copied!' : 'Copy link'}
          </button>
        </div>
        {copyStatus === 'failed' && (
          <p role="alert" className="create-link-error">Could not copy automatically. Copy the selected link manually.</p>
        )}
        <a href={link.shortUrl} target="_blank" rel="noopener noreferrer">Open short link ↗</a>
      </div>
      <div>
        <span className="url-input-label">Destination URL</span>
        <span className="create-link-destination">{link.originalUrl}</span>
      </div>
      <div className="create-link-actions">
        <Link to="/history">View all links</Link>
        <button className="create-link-secondary" type="button" onClick={onReset}>Create another</button>
      </div>
    </section>
  );
}

export default function CreateUrl() {
  const [link, setLink] = useState(null);
  const inputRef = useRef(null);

  const startNew = () => {
    setLink(null);
    inputRef.current?.focus();
  };

  return (
    <Layout onCreateNew={startNew}>
      <div className="create-link-page">
        <Link to="/history" className="create-link-back">← All links</Link>
        {link ? (
          <CreatedLink link={link} onReset={startNew} />
        ) : (
          <CreateForm inputRef={inputRef} onCreated={setLink} />
        )}
      </div>
    </Layout>
  );
}
