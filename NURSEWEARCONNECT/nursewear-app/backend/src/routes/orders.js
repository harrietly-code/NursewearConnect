const express = require('express');
const router = express.Router();
const pool = require('../db/pool');
const { v4: uuidv4 } = require('uuid');
const { authenticate, requireRole } = require('../middleware/auth');

// POST /api/orders  — create order + items
router.post('/', authenticate, async (req, res) => {
  const { items, shipping_address, total_amount } = req.body;
  if (!items || !items.length || !shipping_address) {
    return res.status(400).json({ error: 'items and shipping_address are required' });
  }
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const orderId = uuidv4();
    await client.query(
      `INSERT INTO orders (id, user_id, total_amount, shipping_address, status) VALUES ($1,$2,$3,$4,'pending')`,
      [orderId, req.user.id, total_amount, shipping_address]
    );
    for (const item of items) {
      await client.query(
        `INSERT INTO order_items (order_id, product_id, quantity, size, color, embroidery_details, custom_measurements, price_at_purchase)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
        [orderId, item.product_id, item.quantity, item.size || null, item.color || null, item.embroidery_details || null, JSON.stringify(item.custom_measurements || null), item.price_at_purchase]
      );
    }
    await client.query('COMMIT');
    res.status(201).json({ order_id: orderId, message: 'Order placed successfully' });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error(err);
    res.status(500).json({ error: 'Failed to place order' });
  } finally {
    client.release();
  }
});

// GET /api/orders  — get current user's orders
router.get('/', authenticate, async (req, res) => {
  try {
    const orders = await pool.query(
      `SELECT o.*, json_agg(json_build_object('id', oi.id,'product_id',oi.product_id,'quantity',oi.quantity,'size',oi.size,'color',oi.color,'price_at_purchase',oi.price_at_purchase,'product_name',p.name,'product_image',(p.images)[1])) as items
       FROM orders o
       LEFT JOIN order_items oi ON o.id = oi.order_id
       LEFT JOIN products p ON oi.product_id = p.id
       WHERE o.user_id = $1
       GROUP BY o.id ORDER BY o.created_at DESC`,
      [req.user.id]
    );
    res.json(orders.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

// GET /api/orders/all  — admin/vendor: all orders
router.get('/all', authenticate, requireRole('admin', 'vendor'), async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT o.*, u.full_name as customer_name, u.email as customer_email,
       json_agg(json_build_object('product_name',p.name,'quantity',oi.quantity,'size',oi.size,'price',oi.price_at_purchase)) as items
       FROM orders o
       JOIN users u ON o.user_id = u.id
       LEFT JOIN order_items oi ON o.id = oi.order_id
       LEFT JOIN products p ON oi.product_id = p.id
       GROUP BY o.id, u.full_name, u.email ORDER BY o.created_at DESC`
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

// PATCH /api/orders/:id/status  — vendor/admin update status
router.patch('/:id/status', authenticate, requireRole('admin', 'vendor'), async (req, res) => {
  const { status } = req.body;
  const valid = ['pending', 'processing', 'ready', 'delivered', 'cancelled'];
  if (!valid.includes(status)) return res.status(400).json({ error: 'Invalid status' });
  try {
    await pool.query('UPDATE orders SET status = $1 WHERE id = $2', [status, req.params.id]);
    res.json({ message: 'Order status updated' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update order status' });
  }
});

module.exports = router;
