import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import categoriesRouter from './routes/categories.js';
import transactionsRouter from './routes/transactions.js';
import summaryRouter from './routes/summary.js';
import savingsAccountsRouter from './routes/savingsAccounts.js';
import subscriptionsRouter from './routes/subscriptions.js';
import authRouter from './routes/auth.js';
import { requireAuth } from './middleware/auth.js';

dotenv.config();

if (!process.env.JWT_SECRET) {
  console.error('JWT_SECRET is required in server/.env');
  process.exit(1);
}

const app = express();
const PORT = process.env.PORT ?? 3001;

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.use('/api/auth', authRouter);
app.use('/api/categories', requireAuth, categoriesRouter);
app.use('/api/transactions', requireAuth, transactionsRouter);
app.use('/api/summary', requireAuth, summaryRouter);
app.use('/api/savings-accounts', requireAuth, savingsAccountsRouter);
app.use('/api/subscriptions', requireAuth, subscriptionsRouter);

app.use((err, _req, res, _next) => {
  console.error(err);
  const message =
    process.env.NODE_ENV === 'development' ? err.message : 'Internal server error';
  res.status(500).json({ error: message });
});

app.listen(PORT, () => {
  console.log(`API listening on http://localhost:${PORT}`);
});
