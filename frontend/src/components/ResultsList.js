import React from 'react';
import BusinessCard from './BusinessCard';

/**
 * ResultsList — renders a skeleton loader while fetching, an empty state when
 * there are no results, and a paginated list of BusinessCard components.
 */
export default function ResultsList({ results, loading, pagination, onPageChange }) {
  // ── Loading skeleton ────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="results-list" aria-busy="true" aria-label="Loading results">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="skeleton-card">
            <div className="skeleton-line" style={{ height: 18, width: '55%' }} />
            <div className="skeleton-line" style={{ height: 14, width: '75%' }} />
            <div className="skeleton-line" style={{ height: 14, width: '35%' }} />
          </div>
        ))}
      </div>
    );
  }

  // ── Empty / not-yet-searched state ──────────────────────────────────────
  if (!results || results.length === 0) {
    const hasSearched = pagination !== null;
    return (
      <div className="results-empty">
        <div className="empty-icon">{hasSearched ? '🔍' : '🏙️'}</div>
        {hasSearched
          ? 'No matching businesses found. Try a different location or business type.'
          : 'Enter a location and business type above to get started.'}
      </div>
    );
  }

  // ── Build pagination page numbers (show up to 7 page buttons) ──────────
  const buildPageButtons = () => {
    if (!pagination || pagination.totalPages <= 1) return [];
    const { page, totalPages } = pagination;
    const pages = [];

    // Always show first, last, current ±2, with "…" gaps
    const range = new Set([1, totalPages, page, page - 1, page + 1, page - 2, page + 2]);
    const sorted = [...range].filter((p) => p >= 1 && p <= totalPages).sort((a, b) => a - b);

    sorted.forEach((p, idx) => {
      if (idx > 0 && p - sorted[idx - 1] > 1) pages.push('ellipsis-' + idx);
      pages.push(p);
    });
    return pages;
  };

  const pageButtons = buildPageButtons();

  return (
    <>
      <div className="results-list" role="list" aria-label="Business results">
        {results.map((biz) => (
          <BusinessCard key={biz.place_id} business={biz} />
        ))}
      </div>

      {/* Pagination controls */}
      {pagination && pagination.totalPages > 1 && (
        <nav className="pagination" aria-label="Results pagination">
          <button
            onClick={() => onPageChange(pagination.page - 1)}
            disabled={pagination.page <= 1}
            aria-label="Previous page"
          >
            ← Prev
          </button>

          {pageButtons.map((p) =>
            typeof p === 'string' ? (
              <span key={p} className="pagination-info">…</span>
            ) : (
              <button
                key={p}
                className={p === pagination.page ? 'active' : ''}
                onClick={() => onPageChange(p)}
                aria-current={p === pagination.page ? 'page' : undefined}
              >
                {p}
              </button>
            )
          )}

          <button
            onClick={() => onPageChange(pagination.page + 1)}
            disabled={pagination.page >= pagination.totalPages}
            aria-label="Next page"
          >
            Next →
          </button>

          <span className="pagination-info">
            Page {pagination.page} of {pagination.totalPages}
          </span>
        </nav>
      )}
    </>
  );
}
