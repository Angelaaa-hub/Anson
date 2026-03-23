const express = require('express');
const cors = require('cors');
const fs = require('fs').promises;
const path = require('path');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.static('.')); // Serve frontend files
app.use(express.json());

// Load mock data
const dataPath = path.join(__dirname, 'data.json');
let listings = [];

async function loadData() {
  try {
    const data = await fs.readFile(dataPath, 'utf8');
    listings = JSON.parse(data);
  } catch (err) {
    console.log('Using empty data');
  }
}

// Routes
app.get('/api/listings', async (req, res) => {
  await loadData();
  const { category, q } = req.query;
  let filtered = listings;
  if (category) filtered = filtered.filter(l => l.category === category);
  if (q) filtered = filtered.filter(l => l.name.toLowerCase().includes(q.toLowerCase()) || l.location.toLowerCase().includes(q.toLowerCase()));
  res.json(filtered);
});

app.get('/api/categories', (req, res) => {
  const categories = [...new Set(listings.map(l => l.category))];
  res.json(categories);
});

app.listen(PORT, () => {
  console.log(`Anson server running at http://localhost:${PORT}`);
  loadData();
});

