import { useCallback, useEffect, useState } from 'react';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import SummaryCards from './SummaryCards.jsx';
import TransactionForm from './TransactionForm.jsx';
import TransactionList from './TransactionList.jsx';
import SavingsSection from './SavingsSection.jsx';
import SubscriptionsSection from './SubscriptionsSection.jsx';
import { currentMonth, formatMonthLabel } from '../utils/format.js';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [month, setMonth] = useState(currentMonth());
  const [summary, setSummary] = useState(null);
  const [categories, setCategories] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [savingsAccounts, setSavingsAccounts] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [subscriptionsTotal, setSubscriptionsTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [savingsSubmitting, setSavingsSubmitting] = useState(false);
  const [subscriptionsSubmitting, setSubscriptionsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [summaryData, categoryData, transactionData, savingsData, subscriptionsData] =
        await Promise.all([
          api.getSummary(month),
          api.getCategories(),
          api.getTransactions(month),
          api.getSavingsAccounts(),
          api.getSubscriptions(),
        ]);
      setSummary(summaryData);
      setCategories(categoryData);
      setTransactions(transactionData);
      setSavingsAccounts(savingsData);
      setSubscriptions(subscriptionsData.subscriptions);
      setSubscriptionsTotal(subscriptionsData.total_monthly);
    } catch (err) {
      if (err.status === 401) {
        logout();
        return;
      }
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [month, logout]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleAddTransaction(body) {
    setSubmitting(true);
    setError(null);
    try {
      await api.createTransaction(body);
      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id) {
    setError(null);
    try {
      await api.deleteTransaction(id);
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function runSavingsAction(action) {
    setSavingsSubmitting(true);
    setError(null);
    try {
      await action();
      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingsSubmitting(false);
    }
  }

  function handleAddSavingsAccount(body) {
    return runSavingsAction(() => api.createSavingsAccount(body));
  }

  function handleAddSavingsMovement(accountId, body) {
    return runSavingsAction(() => api.createSavingsMovement(accountId, body));
  }

  function handleDeleteSavingsAccount(id) {
    return runSavingsAction(() => api.deleteSavingsAccount(id));
  }

  async function runSubscriptionsAction(action) {
    setSubscriptionsSubmitting(true);
    setError(null);
    try {
      await action();
      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubscriptionsSubmitting(false);
    }
  }

  function handleAddSubscription(body) {
    return runSubscriptionsAction(() => api.createSubscription(body));
  }

  function handleUpdateSubscription(id, body) {
    return runSubscriptionsAction(() => api.updateSubscription(id, body));
  }

  function handleDeleteSubscription(id) {
    return runSubscriptionsAction(() => api.deleteSubscription(id));
  }

  function shiftMonth(delta) {
    const [y, m] = month.split('-').map(Number);
    const d = new Date(y, m - 1 + delta, 1);
    setMonth(d.toISOString().slice(0, 7));
  }

  return (
    <div className="app">
      <header className="header">
        <div>
          <p className="header__eyebrow">Personal finance</p>
          <h1 className="header__title">Budget App</h1>
          <p className="header__user">{user.email}</p>
        </div>
        <div className="header__actions">
          <nav className="month-nav" aria-label="Select month">
            <button type="button" className="btn btn--ghost" onClick={() => shiftMonth(-1)}>
              ←
            </button>
            <span className="month-nav__label">{formatMonthLabel(month)}</span>
            <button
              type="button"
              className="btn btn--ghost"
              onClick={() => shiftMonth(1)}
              disabled={month >= currentMonth()}
            >
              →
            </button>
          </nav>
          <button type="button" className="btn btn--ghost" onClick={logout}>
            Sign out
          </button>
        </div>
      </header>

      {error && (
        <div className="alert" role="alert">
          {error}
          <span className="alert__hint">
            {' '}
            Make sure PostgreSQL is running and you ran <code>npm run db:init</code>.
          </span>
        </div>
      )}

      <main className="layout">
        <section className="layout__primary">
          <SummaryCards summary={summary} loading={loading} />
          <SubscriptionsSection
            subscriptions={subscriptions}
            totalMonthly={subscriptionsTotal}
            loading={loading}
            onAdd={handleAddSubscription}
            onUpdate={handleUpdateSubscription}
            onDelete={handleDeleteSubscription}
            submitting={subscriptionsSubmitting}
          />
          <SavingsSection
            accounts={savingsAccounts}
            loading={loading}
            onAddAccount={handleAddSavingsAccount}
            onAddMovement={handleAddSavingsMovement}
            onDeleteAccount={handleDeleteSavingsAccount}
            submitting={savingsSubmitting}
          />
          <div className="card">
            <h2 className="card__title">Transactions</h2>
            <TransactionList
              transactions={transactions}
              loading={loading}
              onDelete={handleDelete}
            />
          </div>
        </section>

        <aside className="layout__sidebar">
          <TransactionForm
            categories={categories}
            onSubmit={handleAddTransaction}
            submitting={submitting}
          />
        </aside>
      </main>
    </div>
  );
}
