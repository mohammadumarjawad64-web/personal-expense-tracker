import 'dotenv/config';
import express from 'express';
import { createApp } from './routes.js';
import { createStore } from './store.js';

let connection;
async function getStore() {
  if (!process.env.MONGODB_URI) throw new Error('Database connection is not configured.');
  if (!connection) {
    connection = createStore({ uri: process.env.MONGODB_URI }).catch(error => {
      connection = undefined;
      throw error;
    });
  }
  return connection;
}

const store = {
  async list() { return (await getStore()).list(); },
  async create(record) { return (await getStore()).create(record); },
  async update(id, record) { return (await getStore()).update(id, record); },
  async remove(id) { return (await getStore()).remove(id); }
};

export default createApp(store, undefined, express());
