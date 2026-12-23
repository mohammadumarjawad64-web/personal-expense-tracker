export const expenseCategories = ['Food', 'Travel', 'Bills', 'Other'];
export const incomeCategories = ['Salary', 'Freelance', 'Other'];
export const categories = [...new Set([...expenseCategories, ...incomeCategories])];

export function categoriesForType(type, existingRecord = null) {
  const options = type === 'Income' ? incomeCategories : expenseCategories;
  // Older income records may use an expense category. Keep them editable.
  if (existingRecord?.type === type && categories.includes(existingRecord.category) && !options.includes(existingRecord.category)) {
    return [...options, existingRecord.category];
  }
  return options;
}
