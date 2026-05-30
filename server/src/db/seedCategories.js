const DEFAULT_CATEGORIES = [
  ['Salary', 'income'],
  ['Freelance', 'income'],
  ['Other income', 'income'],
  ['Rent', 'expense'],
  ['Groceries', 'expense'],
  ['Transport', 'expense'],
  ['Dining out', 'expense'],
  ['Entertainment', 'expense'],
  ['Other expense', 'expense'],
];

export async function seedDefaultCategories(client, userId) {
  for (const [name, type] of DEFAULT_CATEGORIES) {
    await client.query(
      `INSERT INTO categories (user_id, name, type) VALUES ($1, $2, $3)
       ON CONFLICT (user_id, name) DO NOTHING`,
      [userId, name, type],
    );
  }
}
