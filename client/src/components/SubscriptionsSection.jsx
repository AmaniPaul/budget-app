import { useState } from 'react';
import { formatBillingDay, formatCurrency } from '../utils/format.js';

const emptyForm = {
  name: '',
  monthly_cost: '',
  billing_day: '1',
};

function SubscriptionForm({ initial, onSubmit, onCancel, submitting }) {
  const [form, setForm] = useState(initial ?? emptyForm);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    await onSubmit({
      name: form.name,
      monthly_cost: form.monthly_cost,
      billing_day: Number(form.billing_day),
    });
    if (!initial) {
      setForm(emptyForm);
    }
  }

  return (
    <form className="subscription-form" onSubmit={handleSubmit}>
      <input
        type="text"
        name="name"
        placeholder="Service (e.g. Spotify)"
        required
        value={form.name}
        onChange={handleChange}
      />
      <input
        type="number"
        name="monthly_cost"
        placeholder="Monthly cost"
        min="0.01"
        step="0.01"
        required
        value={form.monthly_cost}
        onChange={handleChange}
      />
      <label className="subscription-form__day">
        <span>Charged on day</span>
        <input
          type="number"
          name="billing_day"
          min="1"
          max="31"
          required
          value={form.billing_day}
          onChange={handleChange}
        />
      </label>
      <div className="subscription-form__actions">
        <button type="submit" className="btn btn--primary btn--small" disabled={submitting}>
          {initial ? 'Save' : 'Add subscription'}
        </button>
        {onCancel && (
          <button type="button" className="btn btn--ghost btn--small" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

export default function SubscriptionsSection({
  subscriptions,
  totalMonthly,
  loading,
  onAdd,
  onUpdate,
  onDelete,
  submitting,
}) {
  const [editingId, setEditingId] = useState(null);

  const editing = subscriptions.find((s) => s.id === editingId);

  async function handleAdd(body) {
    await onAdd(body);
  }

  async function handleUpdate(body) {
    await onUpdate(editingId, body);
    setEditingId(null);
  }

  return (
    <section className="card subscriptions-section" aria-labelledby="subscriptions-heading">
      <div className="subscriptions-section__header">
        <div>
          <h2 id="subscriptions-heading" className="card__title">
            Subscriptions
          </h2>
          {!loading && subscriptions.length > 0 && (
            <p className="subscriptions-section__total">
              Monthly total: <strong>{formatCurrency(totalMonthly)}</strong>
            </p>
          )}
        </div>
      </div>

      {editing ? (
        <div className="subscriptions-section__edit">
          <p className="muted">Editing {editing.name}</p>
          <SubscriptionForm
            initial={{
              name: editing.name,
              monthly_cost: String(editing.monthly_cost),
              billing_day: String(editing.billing_day),
            }}
            onSubmit={handleUpdate}
            onCancel={() => setEditingId(null)}
            submitting={submitting}
          />
        </div>
      ) : (
        <SubscriptionForm onSubmit={handleAdd} submitting={submitting} />
      )}

      {loading ? (
        <p className="muted">Loading subscriptions…</p>
      ) : subscriptions.length === 0 ? (
        <p className="muted empty-state">No subscriptions yet. Add one above.</p>
      ) : (
        <ul className="subscription-list">
          {subscriptions.map((sub) => (
            <li key={sub.id} className="subscription-item">
              <div className="subscription-item__main">
                <span className="subscription-item__name">{sub.name}</span>
                <span className="subscription-item__billing">
                  Charged on the {formatBillingDay(sub.billing_day)}
                </span>
              </div>
              <div className="subscription-item__actions">
                <span className="subscription-item__cost">
                  {formatCurrency(sub.monthly_cost)}/mo
                </span>
                <button
                  type="button"
                  className="btn btn--ghost btn--small"
                  onClick={() => setEditingId(sub.id)}
                  disabled={editingId != null}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="btn btn--ghost btn--small"
                  onClick={() => onDelete(sub.id)}
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
