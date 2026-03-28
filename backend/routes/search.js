const express = require('express');
const axios = require('axios');
const router = express.Router();

const PLACES_API_BASE = 'https://maps.googleapis.com/maps/api/place';
const API_KEY = process.env.GOOGLE_PLACES_API_KEY;

// ─── Mock data (used when USE_MOCK_DATA=true or API key is missing) ───────────
const MOCK_BUSINESSES = [
  {
    place_id: 'mock_001',
    name: "Joe's Plumbing",
    address: '123 Main St, Oakland, CA 94601',
    phone: '(510) 555-0101',
    website: null,
    confidence: 'high',
    noWebsite: true,
  },
  {
    place_id: 'mock_002',
    name: 'Bay Area Auto Repair',
    address: '456 Broadway Ave, Oakland, CA 94607',
    phone: '(510) 555-0202',
    website: null,
    confidence: 'high',
    noWebsite: true,
  },
  {
    place_id: 'mock_003',
    name: "Maria's Mexican Kitchen",
    address: '789 Fruitvale Ave, Oakland, CA 94601',
    phone: '(510) 555-0303',
    website: null,
    confidence: 'high',
    noWebsite: true,
  },
  {
    place_id: 'mock_004',
    name: 'Lakeside Barbershop',
    address: '321 Lake Park Ave, Oakland, CA 94610',
    phone: null,
    website: null,
    confidence: 'medium',
    noWebsite: true,
  },
  {
    place_id: 'mock_005',
    name: 'East Bay Electricians',
    address: '555 Telegraph Ave, Oakland, CA 94609',
    phone: '(510) 555-0505',
    website: null,
    confidence: 'high',
    noWebsite: true,
  },
  {
    place_id: 'mock_006',
    name: 'Oakland Window Cleaning Co.',
    address: '99 Grand Ave, Oakland, CA 94610',
    phone: '(510) 555-0606',
    website: 'https://oaklandwindows.com', // has a website — filtered out
    confidence: 'high',
    noWebsite: false,
  },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Assign a confidence score based on available data.
 * "high"   → website field is explicitly empty/null
 * "medium" → some data was missing or the place detail call failed
 */
function getConfidence(website, detailFetchFailed = false) {
  if (detailFetchFailed) return 'medium';
  if (!website) return 'high';
  return 'low'; // has a website — caller should filter these out
}

/**
 * Fetch place details (name, address, phone, website) for a single place_id.
 * Returns null if the request fails so the caller can still show partial data.
 */
async function fetchPlaceDetails(placeId) {
  const url = `${PLACES_API_BASE}/details/json`;
  const response = await axios.get(url, {
    params: {
      place_id: placeId,
      // Only request the fields we need — keeps costs down
      fields: 'name,formatted_address,formatted_phone_number,website',
      key: API_KEY,
    },
    timeout: 8000,
  });

  if (response.data.status !== 'OK') {
    console.warn(`Place details status ${response.data.status} for ${placeId}`);
    return null;
  }
  return response.data.result;
}

/**
 * Text-search Google Places for businesses of `type` near `location`.
 * Returns an array of { place_id, name } objects (up to 20 per page).
 */
async function textSearchPlaces(location, type, pageToken = null) {
  const url = `${PLACES_API_BASE}/textsearch/json`;
  const params = {
    query: `${type} in ${location}`,
    key: API_KEY,
  };
  if (pageToken) params.pagetoken = pageToken;

  const response = await axios.get(url, { params, timeout: 10000 });

  if (
    response.data.status !== 'OK' &&
    response.data.status !== 'ZERO_RESULTS'
  ) {
    const msg = response.data.error_message || response.data.status;
    throw new Error(`Google Places API error: ${msg}`);
  }

  return {
    results: response.data.results || [],
    nextPageToken: response.data.next_page_token || null,
  };
}

// ─── Route: GET /search?location=Oakland,CA&type=plumber&page=1 ───────────────
router.get('/', async (req, res) => {
  const { location, type, page = '1', showAll = 'false' } = req.query;

  if (!location || !type) {
    return res
      .status(400)
      .json({ error: 'Both "location" and "type" query params are required.' });
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const PAGE_SIZE = 10;
  const useMock =
    process.env.USE_MOCK_DATA === 'true' || !API_KEY || API_KEY === 'your_google_places_api_key_here';

  try {
    let allBusinesses = [];

    if (useMock) {
      // ── Mock path ────────────────────────────────────────────────────────
      console.log('Using mock data (no API key or USE_MOCK_DATA=true)');
      allBusinesses = MOCK_BUSINESSES.map((b) => ({
        ...b,
        confidence: getConfidence(b.website),
      }));
    } else {
      // ── Live Google Places path ──────────────────────────────────────────
      console.log(`Searching Google Places: "${type}" in "${location}"`);

      // Fetch up to two pages of text-search results (~40 candidates)
      let { results, nextPageToken } = await textSearchPlaces(location, type);
      let candidates = [...results];

      // Google requires a short delay before using nextPageToken
      if (nextPageToken && candidates.length < 40) {
        await new Promise((r) => setTimeout(r, 2000));
        const page2 = await textSearchPlaces(location, type, nextPageToken);
        candidates = candidates.concat(page2.results);
      }

      // Fetch full details for each candidate in parallel (batched to avoid rate limits)
      const BATCH = 5;
      for (let i = 0; i < candidates.length; i += BATCH) {
        const batch = candidates.slice(i, i + BATCH);
        const detailResults = await Promise.all(
          batch.map(async (candidate) => {
            try {
              const detail = await fetchPlaceDetails(candidate.place_id);
              if (!detail) {
                // Detail call failed — include with medium confidence
                return {
                  place_id: candidate.place_id,
                  name: candidate.name,
                  address: candidate.formatted_address || 'Address unavailable',
                  phone: null,
                  website: null,
                  confidence: 'medium',
                  noWebsite: true,
                };
              }

              const website = detail.website || null;
              const confidence = getConfidence(website);
              return {
                place_id: candidate.place_id,
                name: detail.name,
                address: detail.formatted_address || 'Address unavailable',
                phone: detail.formatted_phone_number || null,
                website,
                confidence,
                noWebsite: !website,
              };
            } catch (err) {
              console.warn(`Detail fetch failed for ${candidate.place_id}:`, err.message);
              return null;
            }
          })
        );
        allBusinesses = allBusinesses.concat(detailResults.filter(Boolean));
      }
    }

    // ── Filter: only businesses WITHOUT a website (unless showAll=true) ──
    const filtered =
      showAll === 'true'
        ? allBusinesses
        : allBusinesses.filter((b) => b.noWebsite);

    // ── Pagination ───────────────────────────────────────────────────────
    const totalResults = filtered.length;
    const totalPages = Math.ceil(totalResults / PAGE_SIZE);
    const paginated = filtered.slice((pageNum - 1) * PAGE_SIZE, pageNum * PAGE_SIZE);

    return res.json({
      results: paginated,
      pagination: {
        page: pageNum,
        pageSize: PAGE_SIZE,
        totalResults,
        totalPages,
      },
      meta: {
        location,
        type,
        usingMockData: useMock,
        showAll: showAll === 'true',
      },
    });
  } catch (err) {
    console.error('Search error:', err.message);
    return res.status(502).json({
      error: 'Failed to fetch business data.',
      detail: err.message,
    });
  }
});

module.exports = router;
