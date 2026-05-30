import { Router } from 'express';
import bcrypt from 'bcryptjs';
import pool from '../db/pool.js';
import { seedDefaultCategories } from '../db/seedCategories.js';
import { requireAuth } from '../middleware/auth.js';
import { signToken } from '../utils/jwt.js';

const router = Router();
const SALT_ROUNDS = 10;

function validateCredentials(email, password) {
  if (!email?.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return 'A valid email is required';
  }
  if (!password || password.length < 8) {
    return 'Password must be at least 8 characters';
  }
  return null;
}

router.post('/register', async (req, res, next) => {
  const { email, password } = req.body;
  const validationError = validateCredentials(email, password);
  if (validationError) {
    return res.status(400).json({ error: validationError });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const { rows } = await client.query(
      `INSERT INTO users (email, password_hash) VALUES ($1, $2)
       RETURNING id, email, created_at`,
      [email.trim().toLowerCase(), passwordHash],
    );
    const user = rows[0];

    await seedDefaultCategories(client, user.id);
    await client.query('COMMIT');

    const token = signToken(user);
    res.status(201).json({
      user: { id: user.id, email: user.email },
      token,
    });
  } catch (err) {
    try {
      await client.query('ROLLBACK');
    } catch {
      /* transaction may not have started */
    }
    if (err.code === '23505') {
      return res.status(409).json({ error: 'Email already registered' });
    }
    next(err);
  } finally {
    client.release();
  }
});

router.post('/login', async (req, res, next) => {
  const { email, password } = req.body;

  if (!email?.trim() || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  try {
    const { rows } = await pool.query(
      'SELECT id, email, password_hash FROM users WHERE email = $1',
      [email.trim().toLowerCase()],
    );

    if (rows.length === 0) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const user = rows[0];
    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = signToken(user);
    res.json({
      user: { id: user.id, email: user.email },
      token,
    });
  } catch (err) {
    next(err);
  }
});

router.get('/me', requireAuth, async (req, res) => {
  res.json({ user: { id: req.user.id, email: req.user.email } });
});

export default router;
