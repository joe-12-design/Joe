import React from 'react';

/**
 * BusinessCard — displays a single business with name, address, phone,
 * a "No Website Found" badge, and a confidence score badge.
 */
export default function BusinessCard({ business }) {
  const { name, address, phone, website, confidence, noWebsite } = business;

  return (
    <article className="business-card" role="listitem">
      <div className="card-body">
        <div className="card-name">{name}</div>

        {address && (
          <div className="card-address">
            {/* Link to Google Maps for quick lookup */}
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(name + ' ' + address)}`}
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: '#718096', textDecoration: 'none' }}
            >
              📍 {address}
            </a>
          </div>
        )}

        {phone && (
          <div className="card-phone">
            📞 <a href={`tel:${phone.replace(/\D/g, '')}`}>{phone}</a>
          </div>
        )}

        {/* When showAll is active, some cards may have a website */}
        {website && (
          <div className="card-website">
            🌐 <a href={website} target="_blank" rel="noopener noreferrer">{website}</a>
          </div>
        )}
      </div>

      <div className="card-badges">
        {/* Primary badge */}
        {noWebsite ? (
          <span className="badge-no-website" title="This business has no website listed">
            No Website Found
          </span>
        ) : (
          <span className="badge-confidence badge-confidence--low">Has Website</span>
        )}

        {/* Confidence badge — only meaningful for no-website entries */}
        {noWebsite && (
          <span
            className={`badge-confidence badge-confidence--${confidence}`}
            title={confidenceTooltip(confidence)}
          >
            {confidence === 'high' ? '✓ High confidence' : '~ Medium confidence'}
          </span>
        )}
      </div>
    </article>
  );
}

function confidenceTooltip(confidence) {
  if (confidence === 'high') return 'Website field was explicitly empty in the API response.';
  return 'Some details were unavailable; result may be less reliable.';
}
