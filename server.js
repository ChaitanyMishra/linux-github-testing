const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'urls.json');

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

let urlDb = {};
try {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (fs.existsSync(DATA_FILE)) {
    const raw = fs.readFileSync(DATA_FILE, 'utf8') || '{}';
    urlDb = JSON.parse(raw);
  } else {
    fs.writeFileSync(DATA_FILE, JSON.stringify({}), 'utf8');
    urlDb = {};
  }
} catch (err) {
  console.error('Failed to initialize data file', err);
  urlDb = {};
}

function saveDb() {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(urlDb, null, 2), 'utf8');
  } catch (err) {
    console.error('Failed to save DB', err);
  }
}

app.post('/api/shorten', async (req, res) => {
  const { url } = req.body;
  if (!url) return res.status(400).json({ error: 'Missing url in body' });
  let full = url.trim();
  if (!/^https?:\/\//i.test(full)) full = 'http://' + full;
  const { nanoid } = await import('nanoid');
  const id = nanoid(7);
  urlDb[id] = full;
  saveDb();
  const shortUrl = `${req.protocol}://${req.get('host')}/${id}`;
  res.json({ id, shortUrl, url: full });
});

app.get('/:id', (req, res) => {
  const id = req.params.id;
  const dest = urlDb[id];
  if (dest) return res.redirect(dest);
  res.status(404).send('Short link not found');
});

app.listen(PORT, () => console.log(`Server running: http://localhost:${PORT}`));

module.exports = app;
