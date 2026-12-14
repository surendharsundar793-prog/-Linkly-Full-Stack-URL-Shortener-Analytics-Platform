import { useState } from 'react';
import { BACKEND_ROOT_URL } from '../services/api';
import { matchesLink } from '../services/links';
import Layout from '../components/Layout';
import LinkList from '../components/LinkList';
import useSavedUrls from '../hooks/useSavedUrls';
import '../styles/analytics.css';

const Analytics = () => {
  const { urls, setUrls, loading, loadFailed, retry } = useSavedUrls();
  const shortDomainDisplay = BACKEND_ROOT_URL.replace(/^https?:\/\//, '');
  const [searchQuery, setSearchQuery] = useState('');
  const filteredUrls = urls.filter(link => matchesLink(link, searchQuery));

  // --- Compute Analytics Metrics ---
  const totalUrls = urls.length;
  const totalClicks = urls.reduce((sum, item) => sum + (item.clickcount || 0), 0);
  const avgClicks = totalUrls > 0 ? (totalClicks / totalUrls).toFixed(1) : 0;

  // Sort URLs descending by clickcount
  const sortedByClicks = filteredUrls.sort((a, b) => (b.clickcount || 0) - (a.clickcount || 0));
  const mostClickedUrl = sortedByClicks.length > 0 ? sortedByClicks[0] : null;

  return (
    <Layout searchQuery={searchQuery} onSearchChange={setSearchQuery}>
      {/* Page Header Card */}
      <section className="bitly-create-card" style={{ padding: '24px' }}>
        <div className="bitly-card-header" style={{ marginBottom: 0 }}>
          <div>
            <h2 style={{ fontSize: '22px' }}>Analytics & Engagement</h2>
            <p style={{ color: '#64748b', fontSize: '14px', marginTop: '4px' }}>
              Real-time click statistics, traffic distribution, and link popularity insights.
            </p>
          </div>
          <div className="domain-badge" style={{ marginBottom: 0 }}>
            Total Clicks: <span>{totalClicks} 🔥</span>
          </div>
        </div>
      </section>

      {loading ? (
        <section className="table-card">
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Calculating link analytics...</p>
          </div>
        </section>
      ) : loadFailed ? (
        <section className="table-card">
          <div className="empty-state">
            <h3>Error loading analytics</h3>
            <p>Failed to load recent URLs. Check backend connection.</p>
            <button
              type="button"
              onClick={retry}
              className="create-bitly-btn"
              style={{ margin: '16px auto 0' }}
            >
              Retry
            </button>
          </div>
        </section>
      ) : urls.length === 0 ? (
        <section className="table-card">
          <div className="empty-state">
            <h3>No Analytics Available Yet</h3>
            <p>Create and share shortened URLs from the Dashboard to start tracking real-time click statistics and user engagement.</p>
          </div>
        </section>
      ) : (
        <>
          {/* Stat Cards Grid */}
          <section className="stats-grid">
            <div className="stat-card">
              <div className="stat-card-header">
                <span className="stat-title">Total Short Links</span>
                <span className="stat-icon">🔗</span>
              </div>
              <div className="stat-value">{totalUrls}</div>
              <div className="stat-subtitle">Links generated to date</div>
            </div>

            <div className="stat-card">
              <div className="stat-card-header">
                <span className="stat-title">Total Clicks</span>
                <span className="stat-icon">👆</span>
              </div>
              <div className="stat-value">{totalClicks}</div>
              <div className="stat-subtitle">All-time link redirections</div>
            </div>

            <div className="stat-card">
              <div className="stat-card-header">
                <span className="stat-title">Avg. Clicks / Link</span>
                <span className="stat-icon">📈</span>
              </div>
              <div className="stat-value">{avgClicks}</div>
              <div className="stat-subtitle">Average engagement rate</div>
            </div>

            <div className="stat-card">
              <div className="stat-card-header">
                <span className="stat-title">Top Performing Link</span>
                <span className="stat-icon">🏆</span>
              </div>
              <div className="stat-value">
                {mostClickedUrl && mostClickedUrl.clickcount ? mostClickedUrl.clickcount : 0}
                <span style={{ fontSize: '14px', fontWeight: '400', color: '#64748b', marginLeft: '6px' }}>clicks</span>
              </div>
              <div className="stat-subtitle" title={mostClickedUrl ? `/${mostClickedUrl.shortUrl}` : 'N/A'}>
                {mostClickedUrl ? `${shortDomainDisplay}/${mostClickedUrl.shortUrl}` : 'No clicks yet'}
              </div>
            </div>
          </section>

          {/* Top Performer Spotlight Card */}
          {mostClickedUrl && (mostClickedUrl.clickcount > 0) && (
            <section className="spotlight-card">
              <div className="spotlight-header">
                <span className="spotlight-badge">🔥 #1 Most Clicked Link</span>
                <span className="spotlight-title">Top Performer Spotlight</span>
              </div>
              <div className="spotlight-body">
                <div className="spotlight-info">
                  <a
                    href={`${BACKEND_ROOT_URL}/${mostClickedUrl.shortUrl}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="short-url-link"
                    style={{ fontSize: '18px', fontWeight: '800' }}
                  >
                    {shortDomainDisplay}/{mostClickedUrl.shortUrl}
                  </a>
                </div>
                <div className="spotlight-stats">
                  <div className="spotlight-clicks-count">
                    {mostClickedUrl.clickcount} Clicks
                  </div>
                  <span style={{ color: '#64748b', fontSize: '14px' }}>
                    ({totalClicks > 0 ? Math.round((mostClickedUrl.clickcount / totalClicks) * 100) : 0}% of all traffic)
                  </span>
                </div>
              </div>
            </section>
          )}

          {/* Leaderboard Table Section */}
          <section className="table-card">
            <div className="table-header">
              <h2>{searchQuery ? `Matching Engagement (${sortedByClicks.length})` : 'URL Engagement Leaderboard'}</h2>
            </div>

            {sortedByClicks.length ? (
              <LinkList items={sortedByClicks} setUrls={setUrls} showCreator />
            ) : (
              <p className="empty-state">No matching links.</p>
            )}
          </section>
        </>
      )}
    </Layout>
  );
};

export default Analytics;
