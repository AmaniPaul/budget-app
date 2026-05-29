import { Router } from 'express';
import pool from '../db/pool.js';

const router = Router();

const accountSelect = `
  SELECT
    a.id,
    a.name,
    a.goal_amount::float AS goal_amount,
    a.created_at,
    COALESCE(
      SUM(CASE WHEN m.type = 'deposit' THEN m.amount ELSE -m.amount END),
      0
    )::float AS balance
  FROM savings_accounts a
  LEFT JOIN savings_movements m ON m.account_id = a.id
`;

async function getAccountBalance(client, accountId) {
  const { rows } = await client.query(
    `SELECT COALESCE(
      SUM(CASE WHEN type = 'deposit' THEN amount ELSE -amount END),
      0
    )::float AS balance
    FROM savings_movements
    WHERE account_id = $1`,
    [accountId],
  );
  return rows[0].balance;
}

router.get('/', async (_req, res, next) => {
  try {
    const { rows } = await pool.query(
      `${accountSelect}
       GROUP BY a.id
       ORDER BY a.name`,
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  const { name, goal_amount } = req.body;

  if (!name?.trim()) {
    return res.status(400).json({ error: 'name is required' });
  }

  const parsedGoal = goal_amount === '' || goal_amount == null ? null : Number(goal_amount);
  if (parsedGoal != null && (Number.isNaN(parsedGoal) || parsedGoal <= 0)) {
    return res.status(400).json({ error: 'goal_amount must be a positive number' });
  }

  try {
    const { rows } = await pool.query(
      `INSERT INTO savings_accounts (name, goal_amount)
       VALUES ($1, $2)
       RETURNING id, name, goal_amount::float AS goal_amount, created_at`,
      [name.trim(), parsedGoal],
    );
    res.status(201).json({ ...rows[0], balance: 0 });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'Savings account already exists' });
    }
    next(err);
  }
});

router.delete('/movements/:movementId', async (req, res, next) => {
  try {
    const { rowCount } = await pool.query(
      'DELETE FROM savings_movements WHERE id = $1',
      [req.params.movementId],
    );
    if (rowCount === 0) {
      return res.status(404).json({ error: 'Movement not found' });
    }
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const { rowCount } = await pool.query(
      'DELETE FROM savings_accounts WHERE id = $1',
      [req.params.id],
    );
    if (rowCount === 0) {
      return res.status(404).json({ error: 'Savings account not found' });
    }
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

router.get('/:id/movements', async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      `SELECT id, amount::float AS amount, type, description, occurred_on, created_at
       FROM savings_movements
       WHERE account_id = $1
       ORDER BY occurred_on DESC, id DESC
       LIMIT 20`,
      [req.params.id],
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

router.post('/:id/movements', async (req, res, next) => {
  const { amount, type, description, occurred_on } = req.body;
  const parsedAmount = Number(amount);
  const accountId = req.params.id;

  if (!parsedAmount || parsedAmount <= 0 || !['deposit', 'withdrawal'].includes(type)) {
    return res.status(400).json({
      error: 'amount (positive number) and type (deposit|withdrawal) are required',
    });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const accountCheck = await client.query(
      'SELECT id FROM savings_accounts WHERE id = $1',
      [accountId],
    );
    if (accountCheck.rowCount === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Savings account not found' });
    }

    if (type === 'withdrawal') {
      const balance = await getAccountBalance(client, accountId);
      if (parsedAmount > balance) {
        await client.query('ROLLBACK');
        return res.status(400).json({ error: 'Withdrawal exceeds account balance' });
      }
    }

    const { rows } = await client.query(
      `INSERT INTO savings_movements (account_id, amount, type, description, occurred_on)
       VALUES ($1, $2, $3, $4, COALESCE($5::date, CURRENT_DATE))
       RETURNING id, amount::float AS amount, type, description, occurred_on, created_at`,
      [accountId, parsedAmount, type, description?.trim() ?? '', occurred_on || null],
    );

    await client.query('COMMIT');
    res.status(201).json(rows[0]);
  } catch (err) {
    await client.query('ROLLBACK');
    next(err);
  } finally {
    client.release();
  }
});

export default router;
