import test from 'node:test';
import assert from 'node:assert/strict';
import { categories, categoriesForType, expenseCategories, incomeCategories } from './categories.js';

test('type-specific options include salary and freelance for income', () => {
  assert.deepEqual(categoriesForType('Income'), incomeCategories);
  assert.deepEqual(incomeCategories, ['Salary', 'Freelance', 'Other']);
  assert.deepEqual(categoriesForType('Expense'), expenseCategories);
  assert.ok(categories.includes('Salary') && categories.includes('Freelance'));
});

test('older income categories remain available while editing', () => {
  assert.deepEqual(categoriesForType('Income', { type: 'Income', category: 'Food' }), ['Salary', 'Freelance', 'Other', 'Food']);
  assert.deepEqual(categoriesForType('Expense', { type: 'Income', category: 'Food' }), expenseCategories);
});
