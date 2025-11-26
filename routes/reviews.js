const express = require('express');
const fs = require('fs');
const path = require('path');

const router = express.Router();
const dataPath = path.join(__dirname, '..', 'data', 'reviews.json');

function readData() {
  if (!fs.existsSync(dataPath)) return [];
  const raw = fs.readFileSync(dataPath, 'utf8') || '[]';
  try {
    return JSON.parse(raw);
  } catch (err) {
    return [];
  }
}

function writeData(data) {
  fs.writeFileSync(dataPath, JSON.stringify(data, null, 2), 'utf8');
}

// GET /api/reviews  -> list all reviews
router.get('/', (req, res) => {
  const reviews = readData();
  res.json(reviews);
});

// GET /api/reviews/:id -> get review by id
router.get('/:id', (req, res) => {
  const reviews = readData();
  const item = reviews.find(r => String(r.id) === String(req.params.id));
  if (!item) return res.status(404).json({ message: 'Review not found' });
  res.json(item);
});

// POST /api/reviews -> add a review
router.post('/', (req, res) => {
  const reviews = readData();
  const { title, content, rating } = req.body || {};
  if (!title || !content || typeof rating === 'undefined') {
    return res.status(400).json({ message: 'title, content and rating are required' });
  }

  const id = Date.now();
  const newItem = { id, title, content, rating, createdAt: new Date().toISOString() };
  reviews.push(newItem);
  writeData(reviews);
  res.status(201).json(newItem);
});

// DELETE /api/reviews/:id -> remove review
router.delete('/:id', (req, res) => {
  let reviews = readData();
  const id = String(req.params.id);
  const exists = reviews.some(r => String(r.id) === id);
  if (!exists) return res.status(404).json({ message: 'Review not found' });
  reviews = reviews.filter(r => String(r.id) !== id);
  writeData(reviews);
  res.status(204).end();
});

module.exports = router;
