require('dotenv').config();
const express = require('express');
const cors = require('cors');
const searchRouter = require('./routes/search');

const app = express();
const PORT = process.env.PORT || 5000;

// Allow requests from the React dev server
app.use(cors({ origin: 'http://localhost:3000' }));
app.use(express.json());

// Mount the search route
app.use('/search', searchRouter);

// Health-check endpoint
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Generic error handler
app.use((err, _req, res, _next) => {
  console.error('Unhandled error:', err.message);
  res.status(500).json({ error: 'Internal server error', detail: err.message });
});

app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
  console.log(`Mock mode: ${process.env.USE_MOCK_DATA === 'true' ? 'ON' : 'OFF'}`);
});
