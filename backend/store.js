import { randomUUID } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { MongoClient } from 'mongodb';

export async function createStore({ uri, file = new URL('../data/records.json', import.meta.url) } = {}) {
  if (uri) {
    const client = new MongoClient(uri);
    await client.connect();
    const collection = client.db('personal_expense_tracker').collection('records');
    return {
      list: () => collection.find({}, { projection: { _id: 0 } }).sort({ date: -1, createdAt: -1 }).toArray(),
      async create(record) {
        const item = { ...record, id: randomUUID(), createdAt: new Date().toISOString() };
        await collection.insertOne({ ...item });
        return item;
      },
      async update(id, record) {
        const result = await collection.findOneAndUpdate({ id }, { $set: record }, { returnDocument: 'after', projection: { _id: 0 } });
        return result;
      },
      async remove(id) { return (await collection.deleteOne({ id })).deletedCount > 0; },
      close: () => client.close()
    };
  }
  let records;
  try { records = JSON.parse(await readFile(file, 'utf8')); }
  catch (error) { if (error.code !== 'ENOENT') throw error; records = []; }
  let queue = Promise.resolve();
  const save = () => {
    const target = file instanceof URL ? (awaitPath(file)) : file;
    const snapshot = JSON.stringify(records, null, 2);
    const operation = queue.then(async () => {
      await mkdir(dirname(target), { recursive: true });
      await writeFile(target, snapshot);
    });
    queue = operation.catch(() => {});
    return operation;
  };
  return {
    async list() { return [...records].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)); },
    async create(record) {
      const item = { ...record, id: randomUUID(), createdAt: new Date().toISOString() };
      records.push(item);
      await save();
      return item;
    },
    async update(id, record) {
      const index = records.findIndex(item => item.id === id);
      if (index < 0) return null;
      records[index] = { ...records[index], ...record };
      await save();
      return records[index];
    },
    async remove(id) {
      const index = records.findIndex(item => item.id === id);
      if (index < 0) return false;
      records.splice(index, 1);
      await save();
      return true;
    },
    async close() { await queue; }
  };
}

import { fileURLToPath } from 'node:url';
function awaitPath(url) { return fileURLToPath(url); }
