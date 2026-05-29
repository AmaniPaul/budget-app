import { formatCurrency } from '../utils/format.js';

export default function SummaryCards({ summary, loading }) {
  if (loading) {
    return <p className="muted">Loading summary…</p>;
  }

  if (!summary) return null;

  const balanceClass =
    summary.balance >= 0 ? 'summary-card__value--positive' : 'summary-card__value--negative';

  return (
    <section className="summary-grid" aria-label="Monthly summary">
      <article className="summary-card">
        <span className="summary-card__label">Income</span>
        <span className="summary-card__value summary-card__value--positive">
          {formatCurrency(summary.income)}
        </span>
      </article>
      <article className="summary-card">
        <span className="summary-card__label">Expenses</span>
        <span className="summary-card__value summary-card__value--negative">
          {formatCurrency(summary.expenses)}
        </span>
      </article>
      <article className="summary-card summary-card--highlight">
        <span className="summary-card__label">Balance</span>
        <span className={`summary-card__value ${balanceClass}`}>
          {formatCurrency(summary.balance)}
        </span>
      </article>
    </section>
  );
}
