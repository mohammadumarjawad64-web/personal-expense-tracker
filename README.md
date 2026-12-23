# Personal Expense Tracker

A simple dashboard for recording income and expenses. Add, edit and delete transactions, filter them by category, and see your income, expenses and balance update automatically.

## Technology

| Part | Technology |
| --- | --- |
| Dashboard | React and Vite |
| API | Node.js and Express |
| Cloud database | MongoDB Atlas |
| Hosting | Vercel for the dashboard and API |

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
  app.js             Vercel entry point
  routes.js          Express routes and summaries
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

Expense categories are Food, Travel, Bills and Other. Income categories are Salary, Freelance and Other. Older income records using Food, Travel or Bills remain editable. Choose the type first to see its categories. Amount must be positive and have at most two decimal places. Dates use YYYY-MM-DD. The dashboard displays amounts in PKR. Balance is total income minus total expense.

## Deploy

1. Obtain your Atlas connection string from the account owner.
2. Create a Vercel project with `backend` as its root. Set `MONGODB_URI` in the production environment and deploy.
3. Create a second Vercel project with `frontend` as its root. Select Vite and set `VITE_API_URL` to the API project URL before deploying.
4. Open the dashboard and try adding, editing and deleting a sample record. Check that records persist after an API restart.
5. Record the live app, API and GitHub URLs in the submission report. The project includes a PDF builder in `docs/build_submission.py`.

This exam dashboard uses one shared collection. Use sample records for the public demo.

## Appearance and motion

Use the sun or moon in the header to switch between light and dark themes. The palette button opens Mint, Ocean and Plum accents and a background motion control. Preferences are saved in the current browser.

The background uses subtle time-of-day washes and scroll-linked color where supported. Theme changes use a circular reveal when the browser supports it and a short surface transition otherwise. Reduced-motion preferences disable decorative movement and theme animation.

## Monthly reports and CSV

Choose **Reports** in the dashboard navigation to review a month. The report shows income, expenses, balance and spending by category for the selected month. Select **Export CSV** to download that month's transactions. Months with no transactions cannot be exported.

The report uses the transactions already loaded from the API. The CSV includes the title, amount in PKR, category, date and type.

## Submission

Export the completed Word report as `034_Muhammad_Umar_Final.pdf`. ZIP the project without `node_modules`, `venv`, `.env`, `dist` or local data. Add your real section, chosen option and live links to the report.
