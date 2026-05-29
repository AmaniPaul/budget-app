import { useState } from 'react';
import { formatCurrency } from '../utils/format.js';

function GoalProgress({ balance, goalAmount }) {
  if (!goalAmount) return null;

  const pct = Math.min(100, Math.round((balance / goalAmount) * 100));

  return (
    <div className="savings-goal">
      <div className="savings-goal__bar" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
        <div className="savings-goal__fill" style={{ width: `${pct}%` }} />
      </div>
      <span className="savings-goal__label">
        {pct}% of {formatCurrency(goalAmount)} goal
      </span>
    </div>
  );
}

function AddAccountForm({ onSubmit, submitting }) {
  const [name, setName] = useState('');
  const [goalAmount, setGoalAmount] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    await onSubmit({
      name,
      goal_amount: goalAmount === '' ? null : goalAmount,
    });
    setName('');
    setGoalAmount('');
  }

  return (
    <form className="savings-inline-form" onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Account name"
        required
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <input
        type="number"
        placeholder="Goal (optional)"
        min="0.01"
        step="0.01"
        value={goalAmount}
        onChange={(e) => setGoalAmount(e.target.value)}
      />
      <button type="submit" className="btn btn--ghost btn--small" disabled={submitting}>
        Add account
      </button>
    </form>
  );
}

function MovementForm({ accounts, onSubmit, submitting }) {
  const [accountId, setAccountId] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState('deposit');
  const [description, setDescription] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    await onSubmit(Number(accountId), {
      amount,
      type,
      description,
      occurred_on: new Date().toISOString().slice(0, 10),
    });
    setAmount('');
    setDescription('');
  }

  if (accounts.length === 0) return null;

  return (
    <form className="savings-inline-form savings-inline-form--movement" onSubmit={handleSubmit}>
      <select
        required
        value={accountId}
        onChange={(e) => setAccountId(e.target.value)}
      >
        <option value="">Account</option>
        {accounts.map((a) => (
          <option key={a.id} value={a.id}>
            {a.name}
          </option>
        ))}
      </select>
      <select value={type} onChange={(e) => setType(e.target.value)}>
        <option value="deposit">Deposit</option>
        <option value="withdrawal">Withdrawal</option>
      </select>
      <input
        type="number"
        placeholder="Amount"
        min="0.01"
        step="0.01"
        required
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
      />
      <input
        type="text"
        placeholder="Note (optional)"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
      />
      <button type="submit" className="btn btn--primary btn--small" disabled={submitting}>
        Save
      </button>
    </form>
  );
}

export default function SavingsSection({
  accounts,
  loading,
  onAddAccount,
  onAddMovement,
  onDeleteAccount,
  submitting,
}) {
  const totalSavings = accounts.reduce((sum, a) => sum + a.balance, 0);

  return (
    <section className="card savings-section" aria-labelledby="savings-heading">
      <div className="savings-section__header">
        <div>
          <h2 id="savings-heading" className="card__title">
            Savings accounts
          </h2>
          {!loading && accounts.length > 0 && (
            <p className="savings-section__total">
              Total saved: <strong>{formatCurrency(totalSavings)}</strong>
            </p>
          )}
        </div>
      </div>

      <AddAccountForm onSubmit={onAddAccount} submitting={submitting} />
      <MovementForm accounts={accounts} onSubmit={onAddMovement} submitting={submitting} />

      {loading ? (
        <p className="muted">Loading savings…</p>
      ) : accounts.length === 0 ? (
        <p className="muted empty-state">No savings accounts yet. Add one above.</p>
      ) : (
        <ul className="savings-list">
          {accounts.map((account) => (
            <li key={account.id} className="savings-item">
              <div className="savings-item__top">
                <span className="savings-item__name">{account.name}</span>
                <span className="savings-item__balance">{formatCurrency(account.balance)}</span>
              </div>
              <GoalProgress balance={account.balance} goalAmount={account.goal_amount} />
              <button
                type="button"
                className="btn btn--ghost btn--small savings-item__delete"
                onClick={() => onDeleteAccount(account.id)}
              >
                Delete account
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
