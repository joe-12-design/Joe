import React, { useState, useCallback } from 'react';
import SearchBar from './components/SearchBar';
import ResultsList from './components/ResultsList';
import './App.css';

export default function App() {
  const [results, setResults] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Track the current search so pagination can re-use the same params
  const [currentSearch, setCurrentSearch] = useState({ location: '', type: '', showAll: false });

  const fetchResults = useCallback(async ({ location, type, showAll, page = 1 }) => {
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams({
        location,
        type,
        showAll: showAll ? 'true' : 'false',
        page,
      });

      const res = await fetch(`/search?${params}`);
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || `Server error ${res.status}`);
      }

      setResults(data.results);
      setPagination(data.pagination);
      setMeta(data.meta);
    } catch (err) {
      setError(err.message);
      setResults([]);
      setPagination(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleSearch = useCallback(({ location, type, showAll }) => {
    const search = { location, type, showAll };
    setCurrentSearch(search);
    fetchResults({ ...search, page: 1 });
  }, [fetchResults]);

  const handlePageChange = useCallback((newPage) => {
    fetchResults({ ...currentSearch, page: newPage });
    // Scroll back to top of results
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentSearch, fetchResults]);

  return (
    <div className="app">
      <header className="app-header">
        <h1>
          <span className="icon">📍</span>
          Local Biz Finder
        </h1>
        <p className="tagline">
          Discover local businesses that don't have a website — potential customers you could help.
        </p>
      </header>

      <main className="app-main">
        <SearchBar onSearch={handleSearch} loading={loading} />

        {/* Mock data notice */}
        {meta?.usingMockData && (
          <div className="notice notice--mock">
            <strong>Demo mode:</strong> Showing sample data. Add a Google Places API key to search
            real businesses.
          </div>
        )}

        {error && (
          <div className="notice notice--error">
            <strong>Error:</strong> {error}
          </div>
        )}

        {!loading && !error && meta && (
          <div className="results-summary">
            Found <strong>{pagination.totalResults}</strong>{' '}
            {meta.showAll ? 'businesses' : 'businesses without a website'} for{' '}
            <em>{meta.type}</em> in <em>{meta.location}</em>.
          </div>
        )}

        <ResultsList
          results={results}
          loading={loading}
          pagination={pagination}
          onPageChange={handlePageChange}
        />
      </main>

      <footer className="app-footer">
        <p>Powered by Google Places API · Built with React &amp; Express</p>
      </footer>
    </div>
  );
}
