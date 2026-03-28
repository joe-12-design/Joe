import React, { useState } from 'react';

/**
 * SearchBar — collects location, business type, and the "show all" toggle,
 * then calls onSearch({ location, type, showAll }) when the form is submitted.
 */
export default function SearchBar({ onSearch, loading }) {
  const [location, setLocation] = useState('');
  const [type, setType] = useState('');
  const [showAll, setShowAll] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmedLocation = location.trim();
    const trimmedType = type.trim();
    if (!trimmedLocation || !trimmedType) return;
    onSearch({ location: trimmedLocation, type: trimmedType, showAll });
  };

  return (
    <form className="search-bar" onSubmit={handleSubmit} aria-label="Business search">
      <h2>Find local businesses without a website</h2>

      <div className="search-inputs">
        <input
          type="text"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="City (e.g. Oakland, CA)"
          aria-label="City or location"
          required
        />
        <input
          type="text"
          value={type}
          onChange={(e) => setType(e.target.value)}
          placeholder="Business type (e.g. plumber)"
          aria-label="Business type"
          required
        />
        <button className="btn-search" type="submit" disabled={loading}>
          {loading ? 'Searching…' : 'Find Businesses Without Websites'}
        </button>
      </div>

      {/* Toggle: show ALL results vs only those without a website */}
      <label className="search-options">
        <input
          type="checkbox"
          checked={showAll}
          onChange={(e) => setShowAll(e.target.checked)}
        />
        Show all businesses (including those that have a website)
      </label>
    </form>
  );
}
