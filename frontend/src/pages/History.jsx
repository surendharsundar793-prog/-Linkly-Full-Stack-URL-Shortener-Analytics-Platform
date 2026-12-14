import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDownUp, CheckSquare, ChevronLeft, ChevronRight, Copy, Eye, EyeOff, Globe, Link2, X } from 'lucide-react';
import Layout from '../components/Layout';
import LinkList from '../components/LinkList';
import useSavedUrls from '../hooks/useSavedUrls';
import useLinkClipboard from '../hooks/useLinkClipboard';
import { destinationParts, matchesLink, newestFirst, shortLinkUrl } from '../services/links';
import '../styles/history.css';

const pageSize = 8;
const sorts = {
  'Newest first': newestFirst,
  'Oldest first': (a, b) => newestFirst(b, a),
  'Most clicks': (a, b) => (b.clickcount ?? 0) - (a.clickcount ?? 0) || newestFirst(a, b),
  'Fewest clicks': (a, b) => (a.clickcount ?? 0) - (b.clickcount ?? 0) || newestFirst(a, b),
};

function readHidden() {
  try {
    const ids = JSON.parse(localStorage.getItem('hiddenLinkIds'));
    return Array.isArray(ids) ? ids : [];
  } catch {
    return [];
  }
}

function BulkActions({ items, selected, setSelected, changeVisibility, hidden }) {
  const { copy, feedback, pending } = useLinkClipboard();
  const chosen = items.filter(link => selected.includes(link.id));
  const all = chosen.length === items.length;
  const text = chosen.map(link => shortLinkUrl(link.shortUrl)).join('\n');
  const status = feedback?.url === text ? feedback.status : 'idle';

  return (
    <div className="bulk-actions">
      <label>
        <input type="checkbox" aria-label="Select all on this page" checked={all}
          ref={node => { if (node) node.indeterminate = !all && chosen.length > 0; }}
          onChange={() => setSelected(all ? [] : items.map(item => item.id))} />
        {chosen.length ? chosen.length + ' selected' : 'Select page'}
      </label>
      <button type="button" disabled={!text || pending} aria-live="polite" onClick={() => copy(text)}>
        <Copy />{status === 'copied' ? 'Copied' : pending ? 'Copying…' : 'Copy links'}
      </button>
      <button type="button" disabled={!text} onClick={() => changeVisibility(chosen.map(link => link.id), !hidden)}>
        {hidden ? <Eye /> : <EyeOff />}{hidden ? 'Unhide' : 'Hide'}
      </button>
      {status === 'failed' && (
        <label className="bulk-manual" role="alert">
          Select these links and copy them manually.
          <textarea readOnly value={text} onFocus={event => event.target.select()} />
        </label>
      )}
    </div>
  );
}

export default function History() {
  const { urls, setUrls, loading, loadFailed, retry } = useSavedUrls();
  const [search, setSearch] = useState('');
  const [hiddenIds, setHiddenIds] = useState(readHidden);
  const [hidden, setHidden] = useState(false);
  const [domain, setDomain] = useState('');
  const [sort, setSort] = useState('Newest first');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
  const [notice, setNotice] = useState('');

  const domains = [...new Set(urls.map(link => destinationParts(link.originalUrl).hostname))].sort();
  const matches = urls.filter(link => matchesLink(link, search)
    && (!domain || destinationParts(link.originalUrl).hostname === domain));
  const hiddenSet = new Set(hiddenIds);
  const visible = matches.filter(link => hiddenSet.has(link.id) === hidden).sort(sorts[sort]);
  const pageCount = Math.max(1, Math.ceil(visible.length / pageSize));
  const current = Math.min(page, pageCount);
  const start = (current - 1) * pageSize;
  const items = visible.slice(start, start + pageSize);
  const hasFilters = !!(domain || search.trim());

  function changePage(next) {
    setPage(next);
    setSelected(null);
    setNotice('');
  }

  function changeVisibility(ids, hide) {
    const next = new Set(hiddenIds);
    for (const id of ids) {
      if (hide) next.add(id);
      else next.delete(id);
    }
    try {
      localStorage.setItem('hiddenLinkIds', JSON.stringify([...next]));
      setHiddenIds([...next]);
      setNotice(hide ? 'Hidden on this device. Short links still work.' : 'Moved back to Active.');
      setSelected(null);
    } catch {
      setNotice('Could not save visibility on this device. Allow site storage and try again.');
    }
  }

  function toggle(id) {
    setSelected(ids => ids.includes(id) ? ids.filter(value => value !== id) : [...ids, id]);
  }

  function clearFilters() {
    setSearch('');
    setDomain('');
    changePage(1);
  }

  return (
    <Layout searchQuery={search} onSearchChange={value => { setSearch(value); changePage(1); }}>
      <section className="history-page">
        <div className="history-heading">
          <h1>Link history</h1>
          <button type="button" aria-pressed={!!selected} disabled={!items.length && !selected}
            onClick={() => { setSelected(selected ? null : []); setNotice(''); }}>
            {selected ? <X /> : <CheckSquare />}{selected ? 'Done' : 'Select'}
          </button>
        </div>
        <div className="history-tools">
          <div className="history-tabs" role="group" aria-label="Link visibility">
            {[false, true].map(value => (
              <button key={String(value)} type="button" aria-pressed={hidden === value}
                onClick={() => { setHidden(value); changePage(1); }}>
                {value ? 'Hidden' : 'Active'}
                <span>{value === hidden ? visible.length : matches.length - visible.length}</span>
              </button>
            ))}
          </div>
          <label><Globe />
            <select aria-label="Filter by domain" value={domain}
              onChange={event => { setDomain(event.target.value); changePage(1); }}>
              <option value="">All domains</option>
              {domain && !domains.includes(domain) && <option>{domain}</option>}
              {domains.map(name => <option key={name}>{name}</option>)}
            </select>
          </label>
          <label><ArrowDownUp />
            <select aria-label="Sort links" value={sort}
              onChange={event => { setSort(event.target.value); changePage(1); }}>
              {Object.keys(sorts).map(name => <option key={name}>{name}</option>)}
            </select>
          </label>
        </div>

        {notice && <p className="history-note" role="status">{notice}</p>}
        {hidden && !notice && <p className="history-note">Hidden links still work. Visibility is saved on this device.</p>}
        {loading ? (
          <div className="loading-state" role="status"><div className="spinner" />Loading links…</div>
        ) : loadFailed ? (
          <div className="history-empty" role="alert">Couldn’t load your links.<button onClick={retry}>Retry</button></div>
        ) : items.length === 0 ? (
          <div className="history-empty">
            <Link2 />
            <h2>{hasFilters ? 'No matching links' : hidden ? 'No hidden links' : 'No active links'}</h2>
            {hasFilters ? <button onClick={clearFilters}>Clear filters</button> :
              hidden ? <p>Choose Hide link in a link’s options to move it here.</p> : <Link to="/createurl">Create a link</Link>}
          </div>
        ) : (
          <>
            {selected && <BulkActions items={items} selected={selected} setSelected={setSelected}
              hidden={hidden} changeVisibility={changeVisibility} />}
            <LinkList items={items} setUrls={setUrls} hidden={hidden}
              selection={selected ? { ids: selected, toggle } : null}
              onToggleHidden={id => changeVisibility([id], !hidden)}
              onDelete={id => {
                setSelected(null);
                if (hidden) {
                  const remaining = hiddenIds.filter(value => value !== id);
                  setHiddenIds(remaining);
                  try { localStorage.setItem('hiddenLinkIds', JSON.stringify(remaining)); }
                  catch { setNotice('Link deleted. Could not update the hidden list on this device.'); }
                }
              }} />
            <nav className="link-pagination" aria-label="Link pages">
              <span aria-live="polite">{start + 1}–{start + items.length} of {visible.length} links</span>
              {pageCount > 1 && (
                <>
                  <button type="button" aria-label="Previous" disabled={current === 1}
                    onClick={() => changePage(current - 1)}><ChevronLeft /></button>
                  <span>{current} / {pageCount}</span>
                  <button type="button" aria-label="Next" disabled={current === pageCount}
                    onClick={() => changePage(current + 1)}><ChevronRight /></button>
                </>
              )}
            </nav>
          </>
        )}
      </section>
    </Layout>
  );
}
