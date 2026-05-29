# Budget App

A personal budgeting web app built with **React**, **Node.js**, **Express**, and **PostgreSQL**. Track income and expenses by month, recurring subscriptions (monthly cost and billing day), savings accounts with goals, and deposits or withdrawals.

## Stack

| Layer    | Tech                          |
| -------- | ----------------------------- |
| Frontend | React 19, Vite                |
| Backend  | Node.js, Express 5            |
| Database | PostgreSQL (`pg`)             |

## Project structure

```
budget-app/
├── client/          # React UI (port 5173)
├── server/          # Express API (port 3001)
├── package.json     # Run both with `npm run dev`
└── README.md
```

## Prerequisites

- [Node.js](https://nodejs.org/) 18+
- [PostgreSQL](https://www.postgresql.org/) running locally

## Setup

1. **Install dependencies** (from the project root):

   ```bash
   npm run install:all
   ```

2. **Create the database**:

   ```bash
   createdb budget_app
   ```

3. **Configure the server** — copy the example env file and edit if needed:

   ```bash
   cp server/.env.example server/.env
   ```

   Default connection: `postgresql://localhost:5432/budget_app`

4. **Apply the schema** (tables + seed categories):

   ```bash
   npm run db:init
   ```

5. **Start development** (API + React with hot reload):

   ```bash
   npm run dev
   ```

   Open [http://localhost:5173](http://localhost:5173). The Vite dev server proxies `/api` requests to the Express server.

## API endpoints

| Method | Path                    | Description                    |
| ------ | ----------------------- | ------------------------------ |
| GET    | `/api/health`           | Health check                   |
| GET    | `/api/categories`       | List categories                |
| POST   | `/api/categories`       | Create category                |
| GET    | `/api/transactions`     | List transactions (`?month=`)  |
| POST   | `/api/transactions`     | Create transaction             |
| DELETE | `/api/transactions/:id` | Delete transaction           |
| GET    | `/api/summary`          | Monthly income/expenses/balance |
| GET    | `/api/savings-accounts` | List savings accounts + balances |
| POST   | `/api/savings-accounts` | Create account (`name`, optional `goal_amount`) |
| DELETE | `/api/savings-accounts/:id` | Delete account (and movements) |
| POST   | `/api/savings-accounts/:id/movements` | Deposit or withdrawal |
| DELETE | `/api/savings-accounts/movements/:id` | Delete a movement |
| GET    | `/api/subscriptions` | List subscriptions + monthly total |
| POST   | `/api/subscriptions` | Add subscription (`name`, `monthly_cost`, `billing_day`) |
| PUT    | `/api/subscriptions/:id` | Update subscription |
| DELETE | `/api/subscriptions/:id` | Delete subscription |

## Next steps (ideas)

- User accounts and authentication
- Budget limits per category
- Charts and spending trends
- Export to CSV
