import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createApp } from './routes.js';
import { createStore } from './store.js';

const sample = { title: 'Groceries', amount: 1250.5, category: 'Food', date: '2026-12-20', type: 'Expense' };

async function start(store) {
  const server = createApp(store).listen(0);
  await new Promise(resolve => server.once('listening', resolve));
  const base = 'http://127.0.0.1:' + server.address().port;
  return {
    async call(path, method = 'GET', body) {
      const response = await fetch(base + path, {
        method, headers: { 'Content-Type': 'application/json' },
        body: body === undefined ? undefined : JSON.stringify(body)
      });
      return { status: response.status, data: await response.json() };
    },
    close: () => new Promise(resolve => server.close(resolve))
  };
}

test('CRUD, validation, filtering, summary and local persistence', async () => {
  const folder = await mkdtemp(join(tmpdir(), 'expense-test-'));
  const file = join(folder, 'records.json');
  let store = await createStore({ file });
  let api = await start(store);
  try {
    assert.equal((await api.call('/api/expenses')).status, 200);
    assert.equal((await api.call('/api/expenses', 'POST', { ...sample, title: '' })).status, 400);
    assert.equal((await api.call('/api/expenses', 'POST', { ...sample, date: '2026-02-30' })).status, 400);
    const created = await api.call('/api/expenses', 'POST', sample);
    assert.equal(created.status, 201);
    const path = '/api/expenses/' + created.data.id;
    assert.equal((await api.call(path)).data.title, sample.title);
    assert.equal((await api.call('/api/expenses/missing')).status, 404);
    assert.equal((await api.call(path, 'PUT', { ...sample, amount: -1 })).status, 400);
    const updated = await api.call(path, 'PUT', { ...sample, amount: 1500 });
    assert.equal(updated.status, 200);
    assert.equal(updated.data.amount, 1500);
    assert.equal((await api.call('/api/expenses?category=Travel')).data.length, 0);
    assert.equal((await api.call('/api/summary')).data.balance, -1500);
    await api.close(); await store.close();
    store = await createStore({ file }); api = await start(store);
    assert.equal((await api.call(path)).data.amount, 1500);
    assert.equal((await api.call(path, 'DELETE')).status, 200);
    assert.equal((await api.call(path, 'DELETE')).status, 404);
    assert.equal((await api.call(path, 'PUT', sample)).status, 404);
  } finally {
    await api.close(); await store.close();
    await rm(folder, { recursive: true, force: true });
  }
});

test('unexpected storage errors return JSON 500', async () => {
  const api = await start({ list: async () => { throw new Error('Storage unavailable'); } });
  try {
    const result = await api.call('/api/expenses');
    assert.equal(result.status, 500);
    assert.equal(typeof result.data.message, 'string');
  } finally { await api.close(); }
});

test('income categories are accepted and can be filtered', async () => {
  const folder = await mkdtemp(join(tmpdir(), 'expense-categories-'));
  const store = await createStore({ file: join(folder, 'records.json') });
  const api = await start(store);
  try {
    for (const category of ['Salary', 'Freelance']) {
      const result = await api.call('/api/expenses', 'POST', { ...sample, type: 'Income', category });
      assert.equal(result.status, 201);
      assert.equal((await api.call('/api/expenses?category=' + category)).data.length, 1);
    }
    assert.equal((await api.call('/api/expenses', 'POST', { ...sample, category: 'Salary' })).status, 400);
    assert.equal((await api.call('/api/expenses', 'POST', { ...sample, type: 'Income', category: 'Food' })).status, 201);
    const summary = (await api.call('/api/summary')).data;
    assert.equal(summary.income, 3751.5);
    assert.equal(summary.expense, 0);
    assert.equal(summary.byCategory.Food, 0);
  } finally {
    await api.close(); await store.close();
    await rm(folder, { recursive: true, force: true });
  }
});
