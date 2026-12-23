import express from 'express';
import cors from 'cors';
import { categories, expenseCategories, validateRecord } from './validation.js';

export function summarize(records) {
  let income = 0, expense = 0;
  const byCategory = Object.fromEntries(expenseCategories.map(category => [category, 0]));
  for (const record of records) {
    const cents = Math.round(record.amount * 100);
    if (record.type === 'Income') income += cents;
    else { expense += cents; byCategory[record.category] += cents; }
  }
  return {
    income: income / 100, expense: expense / 100, balance: (income - expense) / 100,
    byCategory: Object.fromEntries(Object.entries(byCategory).map(([key, value]) => [key, value / 100]))
  };
}

export function createApp(store, frontendUrl, app = express()) {
  app.use(cors({ origin: frontendUrl ? frontendUrl.split(',').map(url => url.trim()) : '*' }));
  app.use(express.json());
  app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
  app.get('/api/summary', async (req, res) => res.json(summarize(await store.list())));
  app.get('/api/expenses', async (req, res) => {
    const category = req.query.category;
    if (category && !categories.includes(category)) return res.status(400).json({ message: 'Choose a valid category.' });
    const records = await store.list();
    res.json(category ? records.filter(record => record.category === category) : records);
  });
  app.get('/api/expenses/:id', async (req, res) => {
    const record = (await store.list()).find(item => item.id === req.params.id);
    if (!record) return res.status(404).json({ message: 'Expense not found.' });
    res.json(record);
  });
  app.post('/api/expenses', async (req, res) => {
    let record;
    try { record = validateRecord(req.body); }
    catch (error) { return res.status(400).json({ message: error.message }); }
    res.status(201).json(await store.create(record));
  });
  app.put('/api/expenses/:id', async (req, res) => {
    let record;
    try { record = validateRecord(req.body); }
    catch (error) { return res.status(400).json({ message: error.message }); }
    const updated = await store.update(req.params.id, record);
    if (!updated) return res.status(404).json({ message: 'Expense not found.' });
    res.json(updated);
  });
  app.delete('/api/expenses/:id', async (req, res) => {
    if (!await store.remove(req.params.id)) return res.status(404).json({ message: 'Expense not found.' });
    res.json({ message: 'Expense deleted.' });
  });
  app.use((req, res) => res.status(404).json({ message: 'Endpoint not found.' }));
  app.use((error, req, res, next) => {
    if (error.type === 'entity.parse.failed') return res.status(400).json({ message: 'Invalid JSON.' });
    console.error(error);
    res.status(500).json({ message: 'Something went wrong. Please try again.' });
  });
  return app;
}
