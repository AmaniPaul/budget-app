import { Router } from 'express';
import pool from '../db/pool.js';

const router = Router();

const transactionSelect = `
  SELECT
    t.id,
    t.amount,
    t.description,
    t.occurred_on,
    t.created_at,
    c.id AS category_id,
    c.name AS category_name,
    c.type AS category_type
  FROM transactions t
  JOIN categories c ON c.id = t.category_id
  WHERE c.user_id = $1
`;

router.get('/', async (req, res, next) => {
  const { month } = req.query;
  const userId = req.user.id;

  try {
    let query = `${transactionSelect} ORDER BY t.occurred_on DESC, t.id DESC`;
    const params = [userId];

    if (month) {
      query = `${transactionSelect}
        AND to_char(t.occurred_on, 'YYYY-MM') = $2
        ORDER BY t.occurred_on DESC, t.id DESC`;
      params.push(month);
    }

    const { rows } = await pool.query(query, params);
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  const { amount, description, category_id, occurred_on } = req.body;
  const parsedAmount = Number(amount);

  if (!parsedAmount || parsedAmount <= 0 || !category_id) {
    return res.status(400).json({
      error: 'amount (positive number) and category_id are required',
    });
  }

  try {
    const categoryCheck = await pool.query(
      'SELECT id FROM categories WHERE id = $1 AND user_id = $2',
      [category_id, req.user.id],
    );
    if (categoryCheck.rowCount === 0) {
      return res.status(400).json({ error: 'Invalid category_id' });
    }

    const { rows } = await pool.query(
      `INSERT INTO transactions (amount, description, category_id, occurred_on)
       VALUES ($1, $2, $3, COALESCE($4::date, CURRENT_DATE))
       RETURNING id`,
      [parsedAmount, description?.trim() ?? '', category_id, occurred_on || null],
    );

    const { rows: created } = await pool.query(
      `${transactionSelect} AND t.id = $2`,
      [req.user.id, rows[0].id],
    );
    res.status(201).json(created[0]);
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const { rowCount } = await pool.query(
      `DELETE FROM transactions t
       USING categories c
       WHERE t.id = $1 AND t.category_id = c.id AND c.user_id = $2`,
      [req.params.id, req.user.id],
    );
    if (rowCount === 0) {
      return res.status(404).json({ error: 'Transaction not found' });
    }
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

export default router;
