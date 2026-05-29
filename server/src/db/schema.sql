-- Run once to create the database and tables:
--   createdb budget_app
--   psql budget_app -f server/src/db/schema.sql

CREATE TABLE IF NOT EXISTS categories (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  type VARCHAR(10) NOT NULL CHECK (type IN ('income', 'expense'))
);

CREATE TABLE IF NOT EXISTS transactions (
  id SERIAL PRIMARY KEY,
  amount DECIMAL(12, 2) NOT NULL CHECK (amount > 0),
  description VARCHAR(255) NOT NULL DEFAULT '',
  category_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
  occurred_on DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_transactions_occurred_on ON transactions (occurred_on DESC);

INSERT INTO categories (name, type) VALUES
  ('Salary', 'income'),
  ('Freelance', 'income'),
  ('Other income', 'income'),
  ('Rent', 'expense'),
  ('Groceries', 'expense'),
  ('Transport', 'expense'),
  ('Dining out', 'expense'),
  ('Entertainment', 'expense'),
  ('Other expense', 'expense')
ON CONFLICT (name) DO NOTHING;

CREATE TABLE IF NOT EXISTS savings_accounts (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  goal_amount DECIMAL(12, 2) CHECK (goal_amount IS NULL OR goal_amount > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS savings_movements (
  id SERIAL PRIMARY KEY,
  account_id INTEGER NOT NULL REFERENCES savings_accounts(id) ON DELETE CASCADE,
  amount DECIMAL(12, 2) NOT NULL CHECK (amount > 0),
  type VARCHAR(10) NOT NULL CHECK (type IN ('deposit', 'withdrawal')),
  description VARCHAR(255) NOT NULL DEFAULT '',
  occurred_on DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_savings_movements_account ON savings_movements (account_id, occurred_on DESC);

INSERT INTO savings_accounts (name, goal_amount) VALUES
  ('Emergency fund', 5000),
  ('Vacation', 2000)
ON CONFLICT (name) DO NOTHING;

CREATE TABLE IF NOT EXISTS subscriptions (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  monthly_cost DECIMAL(12, 2) NOT NULL CHECK (monthly_cost > 0),
  billing_day SMALLINT NOT NULL CHECK (billing_day >= 1 AND billing_day <= 31),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_subscriptions_billing_day ON subscriptions (billing_day);

INSERT INTO subscriptions (name, monthly_cost, billing_day) VALUES
  ('Spotify', 10.99, 12),
  ('Gym membership', 45.00, 1),
  ('Netflix', 15.49, 20)
ON CONFLICT (name) DO NOTHING;
