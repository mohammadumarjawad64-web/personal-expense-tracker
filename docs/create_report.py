"""Create the editable exam report. Add real links and screenshots in Word before export."""
from pathlib import Path
from docx import Document
from docx.shared import Inches, Pt, RGBColor

output = Path(__file__).resolve().parents[2]
doc = Document()
section = doc.sections[0]
section.top_margin = section.bottom_margin = Inches(0.85)
section.left_margin = section.right_margin = Inches(1)
normal = doc.styles['Normal']
normal.font.name = 'Times New Roman'
normal.font.size = Pt(12)
normal.paragraph_format.space_after = Pt(6)
normal.paragraph_format.line_spacing = 1.1
for name in ('Title', 'Heading 1', 'Heading 2'):
    doc.styles[name].font.name = 'Times New Roman'
    doc.styles[name].font.color.rgb = RGBColor.from_string('173F37')

def heading(text):
    doc.add_heading(text, level=1)

def para(text):
    doc.add_paragraph(text)

def evidence(text):
    p = doc.add_paragraph()
    r = p.add_run('Screenshot to add — ' + text)
    r.italic = True
    r.font.color.rgb = RGBColor.from_string('6A746D')

def table(headers, rows):
    t = doc.add_table(rows=1, cols=len(headers))
    t.style = 'Light Shading Accent 1'
    for cell, value in zip(t.rows[0].cells, headers):
        cell.text = value
    for row in rows:
        for cell, value in zip(t.add_row().cells, row):
            cell.text = value

doc.add_heading('Personal Expense Tracker', 0)
para('Web Technologies Lab | Final Term Fall 2026')
para('Name: Muhammad Umar')
para('Roll number: 034')
para('Section: [Complete in Word]')
para('Chosen option: [Confirm A, B or C from the exam sheet]')
para('Frontend: React with Vite')
para('Backend: Node.js with Express')
para('Database: MongoDB Atlas')
para('Hosting: Vercel and Render')
para('Live app URL: [Add deployed app link]')
para('Live API URL: [Add deployed API link]')
para('GitHub repository: [Add repository link]')
para('Draft report. Replace the marked fields and insert the required screenshots before exporting the final PDF.')

doc.add_page_break()
heading('Overview')
para('The Personal Expense Tracker records income and expenses. Each transaction has a title, amount, category, date and type. The dashboard shows total income, total expenses and the remaining balance. Users can edit or delete transactions and filter the list by category.')
para('React keeps the dashboard and forms in reusable components. Express provides a separate REST API. MongoDB Atlas is used for persistent cloud storage. Vite supports local development and production builds.')
heading('Project structure')
para('The frontend folder contains the React components, styles and API client. The backend folder contains the Express routes, validation, storage and tests.')
evidence('frontend and backend folders open in VS Code')
heading('Database')
para('The API stores transactions in the records collection of the personal_expense_tracker database when MongoDB Atlas is connected.')
table(['Field', 'Data type'], [('title', 'String'), ('amount', 'Number'), ('category', 'String'), ('date', 'String in YYYY-MM-DD format'), ('type', 'String'), ('id', 'String')])
evidence('Atlas collection with sample records')

doc.add_page_break()
heading('API documentation')
para('POST and PUT accept a JSON transaction with title, amount, category, date and type. The API returns JSON responses.')
table(['Method and path', 'Body', 'Success', 'Errors'], [
    ('GET /api/expenses', 'None', '200', '400, 500'),
    ('GET /api/expenses/:id', 'None', '200', '404, 500'),
    ('POST /api/expenses', 'Transaction', '201', '400, 500'),
    ('PUT /api/expenses/:id', 'Transaction', '200', '400, 404, 500'),
    ('DELETE /api/expenses/:id', 'None', '200', '404, 500'),
    ('GET /api/summary', 'None', '200', '500'),
    ('GET /api/health', 'None', '200', '500')
])
para('Categories are Food, Travel, Bills and Other. Type is Income or Expense. Amounts must be positive and dates must be valid.')
evidence('Postman GET list, GET one, POST, PUT and DELETE responses')
evidence('Postman invalid request (400) and missing record (404)')
para('The project includes a Postman collection in docs/expenses.postman_collection.json.')

doc.add_page_break()
heading('Dashboard features')
features = [
    ('List', 'TransactionList displays records from GET /api/expenses in a table. Each row shows the title, category, date, type and amount.'),
    ('Add', 'RecordForm collects the transaction details and sends POST /api/expenses. The dashboard refreshes after saving.'),
    ('Validation', 'RecordForm checks the title, amount and date before sending. The API checks all fields and returns 400 for invalid data.'),
    ('Edit', 'The edit button opens RecordForm with the selected values. Saving calls PUT /api/expenses/:id.'),
    ('Delete', 'A confirmation dialog asks before removing a transaction. Confirming calls DELETE /api/expenses/:id.'),
    ('Category filter', 'The category selector filters the displayed records. The spending legend also selects a category.'),
    ('Summary cards', 'SummaryCards shows income, expense and balance from GET /api/summary. The Insights component shows the spending breakdown.'),
    ('Loading and errors', 'TransactionList shows Loading while data is requested. App displays a retry message when the API cannot be reached.')
]
for title, description in features:
    doc.add_heading(title, level=2)
    para(description)
para('Add a screenshot for each feature above, including the validation and error states.')

doc.add_page_break()
heading('Deployment and Git')
para('Deploy the API on Render with the Atlas connection string in its environment variables. Deploy the dashboard on Vercel with VITE_API_URL set to the API URL. Set FRONTEND_URL on Render to the deployed dashboard URL.')
evidence('successful Vercel and Render deployments')
evidence('environment variable names with values hidden')
evidence('live dashboard with browser URL visible')
para('The local Git history contains separate commits for the workspace, API, dashboard, tests and documentation.')
evidence('git log --oneline and the GitHub repository page')

doc.add_page_break()
heading('AI usage')
para('ChatGPT / Codex was used to help build and test the project. Example requests from this session include')
for prompt in [
    'Build a full-stack Personal Expense Tracker with CRUD records and summary cards.',
    'Tell me the specifications and technology choices.',
    'Rate the recommended technology stack and explain why to choose it.',
    'Make it easy to use and understand, clean and professional.'
]:
    doc.add_paragraph(prompt, style='List Bullet')
para('Student changes or fixes: [Describe the changes you personally made.]')
heading('Challenges and solutions')
para('The initial package installation could not reach the registry. Installing with network access succeeded. Local API tests also needed local connections to be enabled. The tests then passed.')
heading('How to run')
para('Install Node.js 20 or newer. Open a terminal in the project folder and run npm install, followed by npm run dev. Open http://localhost:5173. The API runs on port 3000.')
para('For Atlas, copy backend/.env.example to backend/.env and set MONGODB_URI. Restart the API. Run npm test to check the API and npm run build to build the dashboard.')
doc.save(output / '034_Muhammad_Umar_Final.docx')
