import { useState, useEffect, useRef } from 'react';
import Layout from '../components/Layout';
import LinkList from '../components/LinkList';
import useSavedUrls from '../hooks/useSavedUrls';
import { matchesLink, newestFirst } from '../services/links';
import '../styles/history.css';

const History = () => {
  const { urls, setUrls, loading, loadFailed } = useSavedUrls();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('Active'); // 'Active' | 'Hidden'
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Hidden Link IDs saved inside localStorage
  const [hiddenIds, setHiddenIds] = useState(() => {
    try {
      const saved = localStorage.getItem('hiddenLinkIds');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Pagination state
  const [requestedPage, setRequestedPage] = useState(1);
  const itemsPerPage = 8;

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Toggle Hide / Unhide state for a link ID
  const toggleHideStatus = (id) => {
    let updatedHiddenIds;
    if (hiddenIds.includes(id)) {
      updatedHiddenIds = hiddenIds.filter((itemId) => itemId !== id);
    } else {
      updatedHiddenIds = [...hiddenIds, id];
    }
    setHiddenIds(updatedHiddenIds);
    localStorage.setItem('hiddenLinkIds', JSON.stringify(updatedHiddenIds));
  };

  const sortedUrls = urls
    .filter(link => matchesLink(link, searchQuery) && hiddenIds.includes(link.id) === (filterStatus === 'Hidden'))
    .sort(newestFirst);

  // Hiding or deleting the last row can remove the current page.
  const totalPages = Math.ceil(sortedUrls.length / itemsPerPage);
  const currentPage = Math.min(requestedPage, Math.max(1, totalPages));
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = sortedUrls.slice(indexOfFirstItem, indexOfLastItem);

  const handleSearchChange = (query) => {
    setSearchQuery(query);
    setRequestedPage(1);
  };

  const handleFilterChange = (status) => {
    if (status !== filterStatus) {
      setFilterStatus(status);
      setRequestedPage(1);
    }
    setIsDropdownOpen(false);
  };

  return (
    <Layout searchQuery={searchQuery} onSearchChange={handleSearchChange}>
      {/* Title & Stats Card */}
      <section className="bitly-create-card" style={{ padding: '24px' }}>
        <div className="bitly-card-header" style={{ marginBottom: 0 }}>
          <div>
            <h2 style={{ fontSize: '22px' }}>Link History</h2>
            <p style={{ color: '#64748b', fontSize: '14px', marginTop: '4px' }}>
              Browse, manage, and filter your active and hidden short links in one directory.
            </p>
          </div>
          <div className="domain-badge" style={{ marginBottom: 0 }}>
            Total {filterStatus} Links: <span>{sortedUrls.length}</span>
          </div>
        </div>
      </section>

      {/* Table Card with Custom Status Dropdown Box */}
      <section className="table-card">
        <div className="table-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2>{searchQuery ? `Matching ${filterStatus} Links (${sortedUrls.length})` : `${filterStatus} Links (${sortedUrls.length})`}</h2>

          {/* Exact Show: Active / Hidden Dropdown from Screenshot */}
          <div className="filter-dropdown-container" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="filter-dropdown-btn"
              title="Filter by link status"
            >
              <span>Show: {filterStatus}</span>
              <span style={{ fontSize: '10px', marginLeft: '4px' }}>{isDropdownOpen ? '▲' : '▼'}</span>
            </button>

            {isDropdownOpen && (
              <div className="filter-dropdown-menu">
                <div
                  onClick={() => handleFilterChange('Active')}
                  className={`filter-dropdown-item ${filterStatus === 'Active' ? 'selected' : ''}`}
                >
                  <span>Active</span>
                  {filterStatus === 'Active' && <span className="filter-checkmark">✓</span>}
                </div>
                <div
                  onClick={() => handleFilterChange('Hidden')}
                  className={`filter-dropdown-item ${filterStatus === 'Hidden' ? 'selected' : ''}`}
                >
                  <span>Hidden</span>
                  {filterStatus === 'Hidden' && <span className="filter-checkmark">✓</span>}
                </div>
              </div>
            )}
          </div>
        </div>

        {loading ? (
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Loading your link history...</p>
          </div>
        ) : loadFailed ? (
          <p className="form-error" role="alert">❌ Could not load history. Please verify backend connection.</p>
        ) : sortedUrls.length === 0 ? (
          <div className="empty-state">
            <h3>No {filterStatus.toLowerCase()} links found</h3>
            <p>
              {searchQuery
                ? `No ${filterStatus.toLowerCase()} URLs matched "${searchQuery}".`
                : filterStatus === 'Active'
                ? 'You have no active links right now. Go to Dashboard to shorten a new URL.'
                : 'You have not hidden any links yet. Clicking Hide on an active link will move it here.'}
            </p>
          </div>
        ) : (
          <>
            <LinkList items={currentItems} setUrls={setUrls}
              hidden={filterStatus === 'Hidden'} onToggleHidden={toggleHideStatus}
              onDelete={id => { if (hiddenIds.includes(id)) toggleHideStatus(id); }} />

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="link-pagination">
                <span style={{ fontSize: '13px', color: '#64748b' }}>
                  Showing {indexOfFirstItem + 1} - {Math.min(indexOfLastItem, sortedUrls.length)} of {sortedUrls.length} {filterStatus.toLowerCase()} links
                </span>
                <div>
                  <button
                    onClick={() => setRequestedPage(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="copy-btn"
                    style={{ padding: '6px 14px' }}
                  >
                    Previous
                  </button>
                  {Array.from({ length: totalPages }, (_, index) => index + 1).map((number) => (
                    <button
                      key={number}
                      onClick={() => setRequestedPage(number)}
                      style={{
                        padding: '6px 12px',
                        borderRadius: '6px',
                        border: '1px solid',
                        borderColor: currentPage === number ? '#1a56db' : '#cbd5e1',
                        backgroundColor: currentPage === number ? '#1a56db' : '#ffffff',
                        color: currentPage === number ? '#ffffff' : '#0f172a',
                        fontWeight: 600,
                        cursor: 'pointer'
                      }}
                    >
                      {number}
                    </button>
                  ))}
                  <button
                    onClick={() => setRequestedPage(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="copy-btn"
                    style={{ padding: '6px 14px' }}
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </section>

    </Layout>
  );
};

export default History;
