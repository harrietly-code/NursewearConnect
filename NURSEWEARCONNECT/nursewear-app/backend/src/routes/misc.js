const express = require('express');
const router = express.Router();
const pool = require('../db/pool');
const { v4: uuidv4 } = require('uuid');
const { authenticate, requireRole } = require('../middleware/auth');

// ─── MESSAGES ───────────────────────────────────────────────────────────────

// GET /api/messages
router.get('/messages', authenticate, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT m.*, 
        sender.full_name as sender_name, sender.avatar_url as sender_avatar,
        receiver.full_name as receiver_name
       FROM messages m
       JOIN users sender ON m.sender_id = sender.id
       LEFT JOIN users receiver ON m.receiver_id = receiver.id
       WHERE m.sender_id = $1 OR m.receiver_id = $1
       ORDER BY m.created_at DESC`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
});

// POST /api/messages
router.post('/messages', authenticate, async (req, res) => {
  const { receiver_id, content } = req.body;
  if (!content) return res.status(400).json({ error: 'content is required' });
  try {
    const result = await pool.query(
      `INSERT INTO messages (id, sender_id, receiver_id, content) VALUES ($1,$2,$3,$4) RETURNING *`,
      [uuidv4(), req.user.id, receiver_id || null, content]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to send message' });
  }
});

// ─── NOTIFICATIONS ───────────────────────────────────────────────────────────

// GET /api/notifications
router.get('/notifications', authenticate, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT * FROM notifications WHERE user_id = $1 ORDER BY created_at DESC LIMIT 50`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch notifications' });
  }
});

// PATCH /api/notifications/:id/read
router.patch('/notifications/:id/read', authenticate, async (req, res) => {
  try {
    await pool.query('UPDATE notifications SET read = TRUE WHERE id = $1 AND user_id = $2', [req.params.id, req.user.id]);
    res.json({ message: 'Marked as read' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update notification' });
  }
});

// ─── PAYMENTS (M-PESA STK PUSH SIMULATION) ───────────────────────────────────

// POST /api/payments/initiate
router.post('/payments/initiate', authenticate, async (req, res) => {
  const { order_id, phone_number, amount } = req.body;
  if (!order_id || !phone_number || !amount) return res.status(400).json({ error: 'order_id, phone_number and amount required' });
  try {
    // In production: call Safaricom M-Pesa STK Push API here
    // Simulating a successful STK push for development
    const paymentId = uuidv4();
    await pool.query(
      `INSERT INTO payments (id, order_id, payment_method, payment_status, amount, phone_number) VALUES ($1,$2,'M-Pesa','pending',$3,$4)`,
      [paymentId, order_id, amount, phone_number]
    );
    res.json({
      payment_id: paymentId,
      message: 'STK Push sent. Enter your M-Pesa PIN to complete payment.',
      checkout_request_id: paymentId // In production this comes from Safaricom
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to initiate payment' });
  }
});

// PATCH /api/payments/:id/confirm  (for dev: simulate payment confirmation)
router.patch('/payments/:id/confirm', authenticate, async (req, res) => {
  try {
    const receipt = `NWC${Date.now()}`;
    await pool.query(
      `UPDATE payments SET payment_status = 'completed', mpesa_receipt = $1 WHERE id = $2`,
      [receipt, req.params.id]
    );
    await pool.query(
      `UPDATE orders o SET status = 'processing' FROM payments p WHERE p.order_id = o.id AND p.id = $1`,
      [req.params.id]
    );
    res.json({ message: 'Payment confirmed', receipt });
  } catch (err) {
    res.status(500).json({ error: 'Failed to confirm payment' });
  }
});

// POST /api/payments/mpesa-callback  (Safaricom calls this)
router.post('/payments/mpesa-callback', async (req, res) => {
  try {
    const callback = req.body?.Body?.stkCallback;
    if (callback?.ResultCode === 0) {
      const receipt = callback.CallbackMetadata?.Item?.find(i => i.Name === 'MpesaReceiptNumber')?.Value;
      // Match by CheckoutRequestID in production
    }
    res.json({ ResultCode: 0, ResultDesc: 'Accepted' });
  } catch (err) {
    res.status(500).json({ error: 'Callback processing failed' });
  }
});

// ─── USERS (admin) ───────────────────────────────────────────────────────────

// GET /api/users  (admin only)
router.get('/users', authenticate, requireRole('admin'), async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, full_name, email, phone_number, role, status, created_at, avatar_url FROM users ORDER BY created_at DESC`
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// PATCH /api/users/:id/status  (admin only)
router.patch('/users/:id/status', authenticate, requireRole('admin'), async (req, res) => {
  const { status } = req.body;
  if (!['active', 'pending', 'suspended'].includes(status)) return res.status(400).json({ error: 'Invalid status' });
  try {
    await pool.query('UPDATE users SET status = $1 WHERE id = $2', [status, req.params.id]);
    res.json({ message: 'User status updated' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update user' });
  }
});

// ─── FAVORITES ───────────────────────────────────────────────────────────────

// GET /api/favorites
router.get('/favorites', authenticate, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT f.product_id, p.* FROM favorites f JOIN products p ON f.product_id = p.id WHERE f.user_id = $1`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch favorites' });
  }
});

// POST /api/favorites
router.post('/favorites', authenticate, async (req, res) => {
  const { product_id } = req.body;
  if (!product_id) return res.status(400).json({ error: 'product_id required' });
  try {
    await pool.query(
      `INSERT INTO favorites (user_id, product_id) VALUES ($1,$2) ON CONFLICT DO NOTHING`,
      [req.user.id, product_id]
    );
    res.status(201).json({ message: 'Added to favorites' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to add favorite' });
  }
});

// DELETE /api/favorites/:productId
router.delete('/favorites/:productId', authenticate, async (req, res) => {
  try {
    await pool.query('DELETE FROM favorites WHERE user_id = $1 AND product_id = $2', [req.user.id, req.params.productId]);
    res.json({ message: 'Removed from favorites' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to remove favorite' });
  }
});

module.exports = router;
