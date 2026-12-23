export const expenseCategories = ['Food', 'Travel', 'Bills', 'Other'];
export const incomeCategories = ['Salary', 'Freelance', 'Other'];
export const categories = [...new Set([...expenseCategories, ...incomeCategories])];
export const types = ['Income', 'Expense'];

export function validateRecord(input) {
  if (!input || typeof input !== 'object') throw new Error('A record is required.');
  const title = typeof input.title === 'string' ? input.title.trim() : '';
  const amount = Number(input.amount);
  const { category, date, type } = input;
  if (!title || title.length > 100) throw new Error('Enter a title of up to 100 characters.');
  if ((typeof input.amount !== 'number' && typeof input.amount !== 'string') || !Number.isFinite(amount) || amount <= 0 || amount > 100000000 || Math.abs(Math.round(amount * 100) - amount * 100) > 0.000001) throw new Error('Enter a positive amount with up to two decimal places.');
  // Accept the original categories for older income records as well.
  const allowedCategories = type === 'Income' ? categories : expenseCategories;
  if (!allowedCategories.includes(category) || !types.includes(type)) throw new Error('Select a valid category and type.');
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date)) || new Date(date).toISOString().slice(0, 10) !== date) throw new Error('Enter a valid date.');
  return { title, amount, category, date, type };
}
