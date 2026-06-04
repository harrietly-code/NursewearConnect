const express = require('express');
const router = express.Router();
const pool = require('../db/pool');
const { authenticate, requireRole } = require('../middleware/auth');

// GET /api/products
router.get('/', async (req, res) => {
  try {
    const { category, gender, search, featured } = req.query;
    let query = `
      SELECT p.*, u.full_name as vendor_name, u.location as vendor_location
      FROM products p
      LEFT JOIN users u ON p.vendor_id = u.id
      WHERE 1=1
    `;
    const params = [];
    if (category && category !== 'All') { params.push(category); query += ` AND p.category = $${params.length}`; }
    if (gender && gender !== 'All') { params.push(gender); query += ` AND (p.gender = $${params.length} OR p.gender = 'Unisex')`; }
    if (search) { params.push(`%${search}%`); query += ` AND (p.name ILIKE $${params.length} OR p.category ILIKE $${params.length})`; }
    if (featured === 'true') { query += ` AND p.featured = TRUE`; }
    query += ` ORDER BY p.created_at DESC`;
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

// GET /api/products/categories
router.get('/categories', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM categories ORDER BY name');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
});

// GET /api/products/:id
router.get('/:id', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT p.*, u.full_name as vendor_name FROM products p LEFT JOIN users u ON p.vendor_id = u.id WHERE p.id = $1`,
      [req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Product not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch product' });
  }
});

// POST /api/products  (vendor/admin)
router.post('/', authenticate, requireRole('vendor', 'admin'), async (req, res) => {
  const { name, category, gender, price_kes, description, images, available_sizes, available_colors, features, in_stock, tag, sub_category, featured } = req.body;
  if (!name || !category || !price_kes) return res.status(400).json({ error: 'name, category and price_kes are required' });
  try {
    const result = await pool.query(
      `INSERT INTO products (vendor_id, name, category, gender, price_kes, description, images, available_sizes, available_colors, features, in_stock, tag, sub_category, featured)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14) RETURNING *`,
      [req.user.id, name, category, gender || 'Unisex', price_kes, description || '', images || [], available_sizes || ['XS','S','M','L','XL','XXL'], JSON.stringify(available_colors || []), features || [], in_stock !== false, tag || null, sub_category || null, featured || false]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create product' });
  }
});

// PATCH /api/products/:id  (vendor/admin)
router.patch('/:id', authenticate, requireRole('vendor', 'admin'), async (req, res) => {
  const allowed = ['name', 'category', 'gender', 'price_kes', 'description', 'images', 'available_sizes', 'available_colors', 'features', 'in_stock', 'tag', 'sub_category', 'featured', 'stock_count'];
  const updates = {};
  for (const key of allowed) { if (req.body[key] !== undefined) updates[key] = req.body[key]; }
  if (Object.keys(updates).length === 0) return res.status(400).json({ error: 'Nothing to update' });

  try {
    // Vendors can only update their own products
    if (req.user.role === 'vendor') {
      const check = await pool.query('SELECT vendor_id FROM products WHERE id = $1', [req.params.id]);
      if (check.rows.length === 0) return res.status(404).json({ error: 'Product not found' });
      if (check.rows[0].vendor_id !== req.user.id) return res.status(403).json({ error: 'Not your product' });
    }
    const setClauses = Object.keys(updates).map((k, i) => `${k} = $${i + 2}`).join(', ');
    await pool.query(`UPDATE products SET ${setClauses} WHERE id = $1`, [req.params.id, ...Object.values(updates)]);
    res.json({ message: 'Product updated' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update product' });
  }
});

// DELETE /api/products/:id  (vendor/admin)
router.delete('/:id', authenticate, requireRole('vendor', 'admin'), async (req, res) => {
  try {
    await pool.query('DELETE FROM products WHERE id = $1', [req.params.id]);
    res.json({ message: 'Product deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete product' });
  }
});

// GET /api/products/:id/reviews
router.get('/:id/reviews', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT r.*, u.full_name FROM reviews r JOIN users u ON r.user_id = u.id WHERE r.product_id = $1 ORDER BY r.created_at DESC`,
      [req.params.id]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch reviews' });
  }
});

// POST /api/products/:id/reviews
router.post('/:id/reviews', authenticate, async (req, res) => {
  const { rating, comment } = req.body;
  if (!rating || rating < 1 || rating > 5) return res.status(400).json({ error: 'Rating 1-5 required' });
  try {
    await pool.query(
      `INSERT INTO reviews (user_id, product_id, rating, comment) VALUES ($1,$2,$3,$4)`,
      [req.user.id, req.params.id, rating, comment || '']
    );
    // Update product rating
    await pool.query(
      `UPDATE products SET rating = (SELECT AVG(rating) FROM reviews WHERE product_id = $1), reviews_count = (SELECT COUNT(*) FROM reviews WHERE product_id = $1) WHERE id = $1`,
      [req.params.id]
    );
    res.status(201).json({ message: 'Review submitted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to submit review' });
  }
});

module.exports = router;
