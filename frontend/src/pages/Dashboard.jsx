import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, ChartNoAxesColumn, CheckCircle2, Link2, Link2Off, MousePointerClick, Plus, SearchX,
} from 'lucide-react';
import Layout from '../components/Layout';
import LinkList from '../components/LinkList';
import CopyableShortLink from '../components/CopyableShortLink';
import useSavedUrls from '../hooks/useSavedUrls';
import useLinkClipboard from '../hooks/useLinkClipboard';
import api from '../services/api';
import { matchesLink, newestFirst, validDestination } from '../services/links';
import '../styles/dashboard.css';

function QuickCreate({ created, onCreated, onReset }) {
  const input = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const clipboard = useLinkClipboard();

  async function submit(event) {
    event.preventDefault();
    if (busy) return;

    if (!validDestination(input.current)) {
      setError('Enter a valid URL starting with https:// or http://.');
      input.current.focus();
      return;
    }
    setBusy(true);
    setError('');
    try {
      const originalUrl = input.current.value.trim();
      const { data } = await api.post('/urls', { originalUrl });
      const saved = data?.data;
      if (saved?.id == null || !saved.shortUrl?.trim()) {
        setError('Could not confirm the new link. Check your links before trying again.');
        return;
      }
      onCreated({ ...saved, originalUrl: saved.originalUrl || originalUrl });
    } catch (err) {
      setError(err.response?.data?.message || 'Could not shorten this link. Try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="quick-create">
      {created ? (
        <>
          <h1 role="status"><CheckCircle2 aria-hidden="true" />Link created</h1>
          <div className="quick-result">
            <CopyableShortLink shortUrl={created.shortUrl} clipboard={clipboard} />
            <button type="button" className="quick-reset" onClick={() => {
              onReset();
              requestAnimationFrame(() => input.current?.focus());
            }}>
              <Plus aria-hidden="true" size={18} />Create another
            </button>
          </div>
        </>
      ) : (
        <form onSubmit={submit} noValidate aria-busy={busy}>
          <h1><label htmlFor="url-input-field">Shorten a link</label></h1>
          <div className="quick-input">
            <Link2 aria-hidden="true" size={21} />
            <input ref={input} id="url-input-field" type="url" placeholder="Paste a long URL here"
              required readOnly={busy} autoCapitalize="none" spellCheck={false}
              aria-describedby={error ? 'quick-error' : undefined} aria-invalid={!!error}
              onChange={() => setError('')} />
            <button type="submit" disabled={busy}>
              {busy ? 'Shortening…' : 'Shorten'}<ArrowRight size={18} aria-hidden="true" />
            </button>
          </div>
          {error && <p role="alert" id="quick-error">{error}</p>}
        </form>
      )}
    </section>
  );
}

function Summary({ urls, unavailable }) {
  const clicks = urls.reduce((sum, link) => sum + (link.clickcount ?? 0), 0);
  const average = urls.length ? clicks / urls.length : 0;
  const stats = [
    { label: 'Total links', value: urls.length, icon: Link2 },
    { label: 'Total clicks', value: clicks, icon: MousePointerClick },
    { label: 'Clicks per link', value: average, icon: ChartNoAxesColumn },
  ];
  return (
    <dl className="link-summary" aria-label="All links">
      {stats.map(({ label, value, icon: Icon }) => (
        <div key={label}>
          <dt><span><Icon aria-hidden="true" /></span>{label}</dt>
          <dd>{unavailable ? '—' : value.toLocaleString('en-US', { maximumFractionDigits: 1 })}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function Dashboard() {
  const { urls, setUrls, loading, loadFailed, retry } = useSavedUrls();
  const [searchQuery, setSearchQuery] = useState('');
  const [createdId, setCreatedId] = useState(null);
  const searching = !!searchQuery.trim();
  const matches = urls.filter(item => matchesLink(item, searchQuery)).sort(newestFirst);
  const recent = searching ? matches : matches.slice(0, 5);

  function addLink(link) {
    setUrls(current => [link, ...current.filter(item => item.id !== link.id)]);
    setSearchQuery('');
    setCreatedId(link.id);
  }

  return (
    <Layout searchQuery={searchQuery} onSearchChange={setSearchQuery}>
      <div className="dashboard-overview">
        <QuickCreate created={urls.find(item => item.id === createdId)} onCreated={addLink}
          onReset={() => setCreatedId(null)} />
        <Summary urls={urls} unavailable={loading || loadFailed} />
        <section aria-labelledby="recent-heading">
          <div className="recent-heading">
            <h2 id="recent-heading">{searching ? 'Search results (' + matches.length + ')' : 'Recent links'}</h2>
            <Link to="/history">View all links <ArrowRight aria-hidden="true" size={16} /></Link>
          </div>
          {loadFailed && (
            <div className="recent-error" role="alert">
              Couldn’t load all your links. <button type="button" onClick={retry}>Retry</button>
            </div>
          )}
          {loading ? (
            <div className="loading-state" role="status"><div className="spinner" />Loading links…</div>
          ) : recent.length ? (
            <LinkList items={recent} setUrls={setUrls} />
          ) : !loadFailed && (
            <div className="recent-empty">
              {searching ? <SearchX aria-hidden="true" /> : <Link2Off aria-hidden="true" />}
              <h3>{searching ? 'No matching links' : 'No links yet'}</h3>
              {searching ? <button type="button" onClick={() => setSearchQuery('')}>Show recent links</button>
                : <p>Paste a destination above to create your first short link.</p>}
            </div>
          )}
        </section>
      </div>
    </Layout>
  );
}
