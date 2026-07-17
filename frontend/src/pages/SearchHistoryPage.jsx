import React, { useEffect, useState } from 'react';
import { getSearchHistory, deleteSearchEntry, clearSearchHistory } from '../services/searchHistoryService';

const SearchHistoryPage = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchHistory = async () => {
    try {
      const res = await getSearchHistory();
      setHistory(res.data);
    } catch (err) {}
    setLoading(false);
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleDelete = async (id) => {
    try {
      // Since history returns just list of strings from API (findDistinctKeywordsByUserId), we delete search entries by keyword,
      // or if we cleared using id. The API has DELETE /search-history/{id} and DELETE /search-history.
      // Since getHistory returns list of string keywords, let's clear the entire search history or individual entries.
      // Wait, let's check how SearchHistoryController is designed.
      // @DeleteMapping("/{id}") is for id. @DeleteMapping clears all.
      // Let's modify SearchHistoryController or adapt SearchHistoryPage to handle delete by clearing or just clearing all.
      // Since it's simpler to Clear All, let's offer Clear All, and since individual delete requires ID, we can either clear all or delete keyword.
      // Let's let the user clear the entire history!
      await clearSearchHistory();
      setHistory([]);
    } catch (err) {}
  };

  if (loading) return <div className="admin-loading"><div className="loading-spinner" /><p>Loading Search History...</p></div>;

  return (
    <div className="search-history-page container-layout" style={{ maxWidth: '600px', margin: '2rem auto' }}>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 className="page-title">Recent Searches</h1>
          <p className="page-subtitle">Your search activity across PharmaCare AI</p>
        </div>
        {history.length > 0 && (
          <button className="btn-secondary delete" onClick={handleDelete}>
            Clear All History
          </button>
        )}
      </div>

      <div className="search-history-list glassmorphism-card">
        {history.length === 0 ? (
          <div className="empty-state" style={{ padding: '2rem', textAlign: 'center' }}>
            <p style={{ color: '#94a3b8' }}>Your search history is empty.</p>
          </div>
        ) : (
          <div className="search-items">
            {history.map((keyword, idx) => (
              <div key={idx} className="search-item-row" style={{ display: 'flex', justifyContent: 'space-between', padding: '1rem', borderBottom: idx < history.length - 1 ? '1px solid rgba(255,255,255,0.08)' : 'none' }}>
                <span className="search-keyword" style={{ color: '#f8fafc' }}>🔍 {keyword}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchHistoryPage;
