import { formatCurrency } from '../utils/format.js';

export default function TransactionList({ transactions, loading, onDelete }) {
  if (loading) {
    return <p className="muted">Loading transactions…</p>;
  }

  if (transactions.length === 0) {
    return <p className="muted empty-state">No transactions this month yet.</p>;
  }

  return (
    <ul className="transaction-list">
      {transactions.map((t) => {
        const isIncome = t.category_type === 'income';
        return (
          <li key={t.id} className="transaction-item">
            <div className="transaction-item__main">
              <span className="transaction-item__desc">
                {t.description || t.category_name}
              </span>
              <span className="transaction-item__meta">
                {t.category_name} · {t.occurred_on}
              </span>
            </div>
            <div className="transaction-item__actions">
              <span
                className={
                  isIncome
                    ? 'transaction-item__amount transaction-item__amount--income'
                    : 'transaction-item__amount transaction-item__amount--expense'
                }
              >
                {isIncome ? '+' : '−'}
                {formatCurrency(t.amount)}
              </span>
              <button
                type="button"
                className="btn btn--ghost btn--small"
                onClick={() => onDelete(t.id)}
                aria-label={`Delete ${t.description || t.category_name}`}
              >
                Delete
              </button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
