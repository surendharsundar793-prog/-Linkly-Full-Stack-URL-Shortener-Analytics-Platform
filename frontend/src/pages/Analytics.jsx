import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChartNoAxesColumn, Clock3, X } from 'lucide-react';
import EngagementCharts from '../components/EngagementCharts';
import Layout from '../components/Layout';
import LinkList from '../components/LinkList';
import LinkSummary from '../components/LinkSummary';
import useSavedUrls from '../hooks/useSavedUrls';
import { engagement } from '../services/engagement';
import { destinationParts } from '../services/links';
import '../styles/analytics.css';

function Report({ urls, setUrls, search, clearSearch }) {
  const [filter, setFilter] = useState(null);
  const { rows, groups, total } = engagement(urls, search);
  const domain = groups.find(group => group.name === filter?.domain);
  const hosts = new Set(domain?.hosts);
  const single = rows.find(link => link.id === filter?.id);
  const results = single ? [single] : domain
    ? rows.filter(link => hosts.has(destinationParts(link.originalUrl).hostname)) : rows;

  function select(next) {
    setFilter(next.name === filter?.name ? null : next);
  }

  if (!rows.length) {
    return (
      <div className="report-message">
        <h2>No matching links</h2>
        <button type="button" onClick={clearSearch}>Show all links</button>
      </div>
    );
  }

  return (
    <>
      <LinkSummary urls={rows} label={search ? 'Matching links' : 'All links'} preciseAverage />
      {total > 0 ? (
        <EngagementCharts rows={rows} groups={groups} total={total} filter={filter} select={select} />
      ) : (
        <div className="report-message">
          <ChartNoAxesColumn /><h2>No clicks yet</h2>
          <p>Clicks will appear here when someone opens one of these short links.</p>
        </div>
      )}
      <div className="ranking-title" id="ranking" tabIndex={-1}>
        <h2 aria-label="URL Engagement Leaderboard">Link leaderboard</h2>
        {single || domain ? (
          <button type="button" onClick={() => setFilter(null)} aria-label="Clear chart filter" title={filter.name}>
            <span>{filter.name}</span><X size={15} />
          </button>
        ) : total > 0 && <span>Choose a bar or domain to filter this list.</span>}
      </div>
      <span className="report-count" role="status">
        {results.length} {results.length === 1 ? 'link' : 'links'} in leaderboard
      </span>
      <LinkList items={results} setUrls={setUrls} onDelete={() => setFilter(null)} showCreator />
    </>
  );
}

export default function Analytics() {
  const { urls, setUrls, loading, loadFailed, retry } = useSavedUrls();
  const [search, setSearch] = useState('');
  return (
    <Layout searchQuery={search} onSearchChange={setSearch}>
      <div className="performance-page">
        <div className="performance-title">
          <h1>Link performance</h1>
          <span><Clock3 size={16} />All time</span>
        </div>
        {loading ? (
          <div className="loading-state" role="status"><div className="spinner" />Calculating link analytics...</div>
        ) : loadFailed ? (
          <div className="report-message" role="alert">
            <h2>Error loading analytics</h2>
            <button type="button" onClick={retry}>Retry</button>
          </div>
        ) : !urls.length ? (
          <div className="report-message">
            <ChartNoAxesColumn /><h2>No Analytics Available Yet</h2>
            <p>Create and share a short link to start measuring clicks.</p>
            <Link to="/createurl">Create a link</Link>
          </div>
        ) : (
          <Report key={search} urls={urls} setUrls={setUrls} search={search} clearSearch={() => setSearch('')} />
        )}
      </div>
    </Layout>
  );
}
