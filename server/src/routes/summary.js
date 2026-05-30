import { Router } from 'express';
import pool from '../db/pool.js';

const router = Router();

router.get('/', async (req, res, next) => {
  const month = req.query.month ?? new Date().toISOString().slice(0, 7);

  try {
    const { rows } = await pool.query(
      `SELECT
        COALESCE(SUM(CASE WHEN c.type = 'income' THEN t.amount ELSE 0 END), 0)::float AS income,
        COALESCE(SUM(CASE WHEN c.type = 'expense' THEN t.amount ELSE 0 END), 0)::float AS expenses
      FROM transactions t
      JOIN categories c ON c.id = t.category_id
      WHERE c.user_id = $1 AND to_char(t.occurred_on, 'YYYY-MM') = $2`,
      [req.user.id, month],
    );

    const income = rows[0].income;
    const expenses = rows[0].expenses;

    res.json({
      month,
      income,
      expenses,
      balance: income - expenses,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
