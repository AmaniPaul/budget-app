import { Router } from 'express';
import pool from '../db/pool.js';

const router = Router();

router.get('/', async (_req, res, next) => {
  try {
    const { rows } = await pool.query(
      'SELECT id, name, type FROM categories ORDER BY type, name',
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  const { name, type } = req.body;

  if (!name?.trim() || !['income', 'expense'].includes(type)) {
    return res.status(400).json({ error: 'name and type (income|expense) are required' });
  }

  try {
    const { rows } = await pool.query(
      'INSERT INTO categories (name, type) VALUES ($1, $2) RETURNING id, name, type',
      [name.trim(), type],
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'Category already exists' });
    }
    next(err);
  }
});

export default router;
