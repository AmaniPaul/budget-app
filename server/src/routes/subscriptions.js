import { Router } from 'express';
import pool from '../db/pool.js';

const router = Router();

function validateSubscriptionInput({ name, monthly_cost, billing_day }) {
  if (!name?.trim()) {
    return 'name is required';
  }
  const cost = Number(monthly_cost);
  if (!cost || cost <= 0) {
    return 'monthly_cost must be a positive number';
  }
  const day = Number(billing_day);
  if (!Number.isInteger(day) || day < 1 || day > 31) {
    return 'billing_day must be an integer from 1 to 31';
  }
  return null;
}

router.get('/', async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      `SELECT id, name, monthly_cost::float AS monthly_cost, billing_day, created_at
       FROM subscriptions
       WHERE user_id = $1
       ORDER BY billing_day, name`,
      [req.user.id],
    );

    const totalMonthly = rows.reduce((sum, s) => sum + s.monthly_cost, 0);
    res.json({ subscriptions: rows, total_monthly: totalMonthly });
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  const error = validateSubscriptionInput(req.body);
  if (error) {
    return res.status(400).json({ error });
  }

  const { name, monthly_cost, billing_day } = req.body;

  try {
    const { rows } = await pool.query(
      `INSERT INTO subscriptions (user_id, name, monthly_cost, billing_day)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, monthly_cost::float AS monthly_cost, billing_day, created_at`,
      [req.user.id, name.trim(), Number(monthly_cost), Number(billing_day)],
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'Subscription already exists' });
    }
    next(err);
  }
});

router.put('/:id', async (req, res, next) => {
  const error = validateSubscriptionInput(req.body);
  if (error) {
    return res.status(400).json({ error });
  }

  const { name, monthly_cost, billing_day } = req.body;

  try {
    const { rows, rowCount } = await pool.query(
      `UPDATE subscriptions
       SET name = $1, monthly_cost = $2, billing_day = $3
       WHERE id = $4 AND user_id = $5
       RETURNING id, name, monthly_cost::float AS monthly_cost, billing_day, created_at`,
      [name.trim(), Number(monthly_cost), Number(billing_day), req.params.id, req.user.id],
    );
    if (rowCount === 0) {
      return res.status(404).json({ error: 'Subscription not found' });
    }
    res.json(rows[0]);
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'Subscription already exists' });
    }
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const { rowCount } = await pool.query(
      'DELETE FROM subscriptions WHERE id = $1 AND user_id = $2',
      [req.params.id, req.user.id],
    );
    if (rowCount === 0) {
      return res.status(404).json({ error: 'Subscription not found' });
    }
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

export default router;
