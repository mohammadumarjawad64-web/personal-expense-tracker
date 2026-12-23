# Personal Expense Tracker

A simple dashboard for recording income and expenses. Add, edit and delete transactions, filter them by category, and see your income, expenses and balance update automatically.

## Technology

| Part | Technology |
| --- | --- |
| Dashboard | React and Vite |
| API | Node.js and Express |
| Cloud database | MongoDB Atlas |
| Hosting | Vercel for the dashboard, Render for the API |

## Project folders

```text
frontend/
  src/
    App.jsx          Dashboard state and actions
    components.jsx   Sidebar, cards, charts, list and forms
    Icons.jsx        Reusable icons
    api.js           Calls to the backend
    styles.css       Responsive design
backend/
  app.js             Express routes and summaries
  server.js          Starts the API
  validation.js      Checks transaction fields
  store.js           MongoDB and local development storage
  test.js            Automated API tests
docs/
  expenses.postman_collection.json
```

## Run locally

Install Node.js 20 or newer. On Windows, double-click `Start-Tracker.cmd` in the project folder. It installs the packages if needed, starts both parts of the app and opens the dashboard in your browser. Keep the terminal window open while using the dashboard.

You can also open a terminal in the project folder and run

```sh
npm install
npm run dev
```

Open http://localhost:5173. The API runs at http://localhost:3000. Without a MongoDB connection, development mode saves records in a local `data/records.json` file. This file is excluded from Git.

Opening `frontend/index.html` directly cannot start React or the API. Use the launcher or the localhost address above.

To use Atlas locally, copy `backend/.env.example` to `backend/.env` and set `MONGODB_URI` to your Atlas connection string. Restart the API after editing the file. Keep the actual file on your own computer.

## Test

```sh
npm test
npm run build
```

The API tests cover creation, listing, individual lookup, editing, deletion, validation, filtering, summaries, local persistence and a simulated server error. Import `docs/expenses.postman_collection.json` into Postman for the exam screenshots. Set its `baseUrl` to the local or deployed API URL. Run Create first to populate `expenseId`, then Get, Update and Delete. The invalid and missing-record requests demonstrate 400 and 404.

## API

| Method | Path | Purpose | Success | Errors |
| --- | --- | --- | --- | --- |
| GET | /api/expenses | List records, optional `?category=Food` | 200 | 400, 500 |
| GET | /api/expenses/:id | Read one record | 200 | 404, 500 |
| POST | /api/expenses | Create a record | 201 | 400, 500 |
| PUT | /api/expenses/:id | Replace editable fields | 200 | 400, 404, 500 |
| DELETE | /api/expenses/:id | Delete a record | 200 | 404, 500 |
| GET | /api/summary | Totals and expense breakdown | 200 | 500 |
| GET | /api/health | Check API availability | 200 | |

POST and PUT use the same JSON body

```json
{
  "title": "Groceries",
  "amount": 1250.50,
  "category": "Food",
  "date": "2026-12-20",
  "type": "Expense"
}
```

Categories are Food, Travel, Bills and Other. Type is Income or Expense. Amount must be positive and have at most two decimal places. Dates use YYYY-MM-DD. The dashboard displays amounts in PKR. Balance is total income minus total expense.

## Deploy

1. Create an Atlas database and obtain its connection string. Use the Atlas dashboard to allow connections from your hosting service.
2. Push this repository to your GitHub account. In Render, create a Web Service from the repository. Use `npm ci` as the build command and `npm start` as the start command. Set `NODE_ENV=production`, `MONGODB_URI` and `FRONTEND_URL` in Render. Render supplies `PORT`. The included `render.yaml` provides these settings for a Blueprint deployment.
3. In Vercel, import the repository and set the root directory to `frontend`. Select Vite, build with `npm run build` and use `dist` as the output directory. Set `VITE_API_URL` to the Render service URL before building.
4. Set Render's `FRONTEND_URL` to the final Vercel URL and redeploy. Open the Vercel URL and try adding, editing and deleting a sample record. Check that it persists after an API restart.
5. Record the live app, API and GitHub URLs in the Word report. Add genuine screenshots from your own deployment, Atlas, Postman, VS Code and GitHub before exporting the final PDF.

This exam dashboard uses one shared collection. Use sample records for the public demo.

## Submission

Export the completed Word report as `034_Muhammad_Umar_Final.pdf`. ZIP the project without `node_modules`, `venv`, `.env`, `dist` or local data. Add your real section, chosen option and live links to the report.
