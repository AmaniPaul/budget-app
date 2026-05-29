import { useState } from 'react';

const emptyForm = {
  amount: '',
  description: '',
  category_id: '',
  occurred_on: new Date().toISOString().slice(0, 10),
};

export default function TransactionForm({ categories, onSubmit, submitting }) {
  const [form, setForm] = useState(emptyForm);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    await onSubmit({
      amount: form.amount,
      description: form.description,
      category_id: Number(form.category_id),
      occurred_on: form.occurred_on,
    });
    setForm({ ...emptyForm, category_id: form.category_id });
  }

  const incomeCategories = categories.filter((c) => c.type === 'income');
  const expenseCategories = categories.filter((c) => c.type === 'expense');

  return (
    <form className="card form" onSubmit={handleSubmit}>
      <h2 className="card__title">Add transaction</h2>

      <div className="form__row">
        <label>
          Amount
          <input
            type="number"
            name="amount"
            min="0.01"
            step="0.01"
            required
            placeholder="0.00"
            value={form.amount}
            onChange={handleChange}
          />
        </label>
        <label>
          Date
          <input
            type="date"
            name="occurred_on"
            required
            value={form.occurred_on}
            onChange={handleChange}
          />
        </label>
      </div>

      <label>
        Category
        <select name="category_id" required value={form.category_id} onChange={handleChange}>
          <option value="">Select a category</option>
          <optgroup label="Income">
            {incomeCategories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </optgroup>
          <optgroup label="Expenses">
            {expenseCategories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </optgroup>
        </select>
      </label>

      <label>
        Description
        <input
          type="text"
          name="description"
          placeholder="e.g. Weekly groceries"
          value={form.description}
          onChange={handleChange}
        />
      </label>

      <button type="submit" className="btn btn--primary" disabled={submitting}>
        {submitting ? 'Saving…' : 'Add transaction'}
      </button>
    </form>
  );
}
