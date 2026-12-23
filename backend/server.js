import 'dotenv/config';
import { pathToFileURL } from 'node:url';
import { createApp } from './routes.js';
import { createStore } from './store.js';

export { createApp };

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (process.env.NODE_ENV === 'production' && !process.env.MONGODB_URI) {
    console.error('Set MONGODB_URI to connect the cloud database.');
    process.exit(1);
  }
  const store = await createStore({ uri: process.env.MONGODB_URI });
  const app = createApp(store, process.env.FRONTEND_URL);
  const port = Number(process.env.PORT || 3000);
  const server = app.listen(port, () => console.log('Expense API running on port ' + port));
  const stop = () => server.close(async () => { await store.close(); process.exit(0); });
  process.on('SIGINT', stop);
  process.on('SIGTERM', stop);
}
