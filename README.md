# Local Biz Finder — No Website

Find local businesses that **don't have a website** using the Google Places API.

---

## Project Structure

```
local-biz-finder/
├── backend/
│   ├── server.js          # Express app entry point
│   ├── routes/search.js   # /search endpoint + Places API logic
│   ├── .env.example       # Copy to .env and fill in your key
│   └── package.json
└── frontend/
    ├── public/index.html
    └── src/
        ├── App.js
        ├── App.css
        ├── index.js
        └── components/
            ├── SearchBar.js
            ├── ResultsList.js
            └── BusinessCard.js
```

---

## Quick Start

### 1. Clone / download the project

```bash
cd local-biz-finder
```

### 2. Set up the backend

```bash
cd backend
npm install
cp .env.example .env
```

Open `.env` and set your Google Places API key:

```
GOOGLE_PLACES_API_KEY=AIza...yourkey...
```

> **No API key?** Set `USE_MOCK_DATA=true` in `.env` and the app will run on
> built-in sample data so you can explore the UI immediately.

Start the backend:

```bash
npm run dev      # uses nodemon (auto-restart on changes)
# or
npm start        # plain node
```

The server runs on **http://localhost:5000**.

### 3. Set up the frontend

Open a **second terminal**:

```bash
cd frontend
npm install
npm start
```

The React app runs on **http://localhost:3000** and proxies `/search` calls to
port 5000 automatically (configured via `"proxy"` in `package.json`).

---

## Getting a Google Places API Key

1. Go to [https://console.cloud.google.com/](https://console.cloud.google.com/)
2. Create or select a project.
3. Navigate to **APIs & Services → Library**.
4. Search for **Places API** and click **Enable**.
5. Go to **APIs & Services → Credentials → Create Credentials → API Key**.
6. (Optional but recommended) Restrict the key to the Places API only.

Paste the key into `backend/.env`:

```
GOOGLE_PLACES_API_KEY=AIzaSy...
```

---

## API Reference

### `GET /search`

| Param      | Required | Description                                      |
|------------|----------|--------------------------------------------------|
| `location` | Yes      | City / address string, e.g. `Oakland, CA`        |
| `type`     | Yes      | Business type, e.g. `plumber`, `restaurant`      |
| `showAll`  | No       | `true` to include businesses that have a website |
| `page`     | No       | Page number (default `1`, 10 results per page)   |

**Example request:**

```
GET http://localhost:5000/search?location=Oakland,CA&type=plumber&page=1
```

**Example response:**

```json
{
  "results": [
    {
      "place_id": "ChIJ...",
      "name": "Joe's Plumbing",
      "address": "123 Main St, Oakland, CA 94601, USA",
      "phone": "(510) 555-0101",
      "website": null,
      "confidence": "high",
      "noWebsite": true
    }
  ],
  "pagination": {
    "page": 1,
    "pageSize": 10,
    "totalResults": 23,
    "totalPages": 3
  },
  "meta": {
    "location": "Oakland, CA",
    "type": "plumber",
    "usingMockData": false,
    "showAll": false
  }
}
```

---

## Features

- Search by city + business type
- Filters to businesses with **no website** (Google Places `website` field empty/null)
- **Confidence score**: `high` when website is explicitly missing, `medium` when details were incomplete
- **"Show all" toggle** to compare no-website vs has-website results side-by-side
- Pagination (10 results per page)
- Skeleton loading states
- Google Maps deep-link on each address
- Click-to-call phone links
- Works fully in **demo / mock mode** without an API key
