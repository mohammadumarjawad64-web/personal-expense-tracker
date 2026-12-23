"""Build the submission PDF from the project evidence and deployment links."""
from pathlib import Path
from xml.sax.saxutils import escape, quoteattr
import json
from PIL import Image as PillowImage
from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import inch
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Image, Table, TableStyle, PageBreak

project = Path(__file__).resolve().parents[1]
output = project.parent / '034_Muhammad_Umar_Final.pdf'
evidence = project / 'docs' / 'evidence'
if not evidence.exists():
    evidence = project.parent / 'report_evidence'
links_file = project / 'docs' / 'deployment.json'
links = json.loads(links_file.read_text(encoding='utf-8')) if links_file.exists() else {}
links.setdefault('github', 'https://github.com/mohammadumarjawad64-web/personal-expense-tracker')
green = colors.HexColor('#173f37')
muted = colors.HexColor('#52665b')
light = colors.HexColor('#e6f2e9')
body = ParagraphStyle('body', fontName='Helvetica', fontSize=10, leading=15, textColor=colors.HexColor('#273a31'), spaceAfter=8)
heading = ParagraphStyle('heading', parent=body, fontName='Helvetica-Bold', fontSize=19, leading=24, textColor=green, spaceAfter=12)
sub = ParagraphStyle('sub', parent=body, fontName='Helvetica-Bold', fontSize=12, leading=16, textColor=green, spaceBefore=5, spaceAfter=5)
small = ParagraphStyle('small', parent=body, fontSize=8.5, leading=12, textColor=muted, spaceAfter=5)
caption = ParagraphStyle('caption', parent=small, alignment=TA_CENTER)
story = []
width = A4[0] - 1.4 * inch

def p(text, style=body):
    return Paragraph(text, style)

def section(title, description=None):
    story.append(p(title, heading))
    if description:
        story.append(p(description))

def link_line(label, value):
    if value:
        safe = escape(value)
        story.append(p(escape(label) + '  <link href=' + quoteattr(value) + ' color="#24654f"><u>' + safe + '</u></link>'))
    else:
        story.append(p(escape(label) + '  Pending deployment', small))

def picture(name, max_width, max_height):
    file = evidence / name
    if not file.exists():
        return p('Evidence image unavailable', small)
    with PillowImage.open(file) as im:
        w, h = im.size
    scale = min(max_width / w, max_height / h)
    return Image(str(file), width=w * scale, height=h * scale)

def pair(items):
    col = width / 2
    images = [picture(filename, col - 12, 3.4 * inch) for filename, title in items]
    captions = [p(title, caption) for filename, title in items]
    table = Table([images, captions], colWidths=[col, col], hAlign='CENTER')
    table.setStyle(TableStyle([('ALIGN',(0,0),(-1,-1),'CENTER'),('VALIGN',(0,0),(-1,-1),'TOP'),
                               ('BOTTOMPADDING',(0,0),(-1,0),8)]))
    story.append(table)

def next_page():
    story.append(PageBreak())

story.append(Spacer(1, 0.5 * inch))
section('Personal Expense Tracker', 'Web Technologies Lab | Final Project')
story.append(Spacer(1, 0.2 * inch))
story.append(p('Muhammad Umar', sub))
story.append(p('Roll number 034'))
story.append(p('React and Vite | Node.js and Express | MongoDB Atlas'))
story.append(Spacer(1, 0.3 * inch))
story.append(p('Project links', sub))
link_line('Live app', links.get('app'))
link_line('Live API', links.get('api'))
link_line('GitHub', links.get('github'))
if links.get('databaseStatus'):
    story.append(p(escape(links['databaseStatus']), small))
story.append(Spacer(1, 0.2 * inch))
story.append(p('This dashboard records income and expenses, calculates balances and helps users review spending by category. Screenshots in this report show the tested application with sample data.', small))

next_page()
section('Dashboard and summaries', 'The cards show total income, total expenses and the balance. The transaction list and spending breakdown update when records change.')
story.append(picture('dashboard.jpg', width, 5.9 * inch))
story.append(p('Dashboard with sample transactions in the local test environment.', caption))
story.append(p('Each record contains a title, amount, category, date and type. Categories are Food, Travel, Bills and Other. Types are Income and Expense. Amounts are displayed in PKR.'))

if (evidence / 'live-dashboard.png').exists():
    next_page()
    section('Live dashboard verification', 'A test expense was added through the deployed dashboard. It remained visible after the page was refreshed.')
    story.append(picture('live-dashboard.png', width, 5.4 * inch))
    story.append(p('Live dashboard after refresh.', caption))

if (evidence / 'live-guide.png').exists():
    next_page()
    section('Beginner guide', 'The How to use button opens a short guide for adding records, checking totals, filtering and editing or deleting a transaction.')
    story.append(picture('live-guide.png', width, 5.4 * inch))
    story.append(p('The guide on the live dashboard.', caption))

if (evidence / 'dark-appearance.png').exists():
    next_page()
    section('Appearance and motion', 'Use the sun or moon button to switch themes. Open Appearance to choose an accent and pause background motion.')
    story.append(picture('dark-appearance.png', width, 4.5 * inch))
    story.append(p('Dark Ocean appearance settings on the live dashboard.', caption))
    story.append(p('Theme and accent preferences are saved in the current browser. Reduced-motion preferences disable decorative animations.'))

if (evidence / 'reports.jpg').exists():
    next_page()
    section('Monthly reports and CSV', 'Open Reports to choose a month and review its income, expenses, balance and spending by category. Export CSV downloads the selected month.')
    story.append(picture('reports.jpg', width, 4.3 * inch))
    story.append(p('Monthly report in the current dashboard with sample data.', caption))
elif (evidence / 'live-monthly-controls.png').exists():
    next_page()
    section('Monthly reports and CSV', 'Open Reports and choose a month to see its income, expenses, balance and spending by category. Export CSV downloads the selected month as a spreadsheet-friendly file.')
    story.append(picture('live-monthly-controls.png', width, 2.5 * inch))
    story.append(p('Live report controls. Financial amounts are outside the captured area.', caption))
    story.append(p('The CSV contains the title, amount in PKR, category, date and type. Export is available when the selected month has transactions.'))

next_page()
section('Adding records and validation', 'The entry form collects transaction details. Invalid values are rejected so the user can correct them before saving.')
pair([('add.jpg','Add transaction form'), ('validation.jpg','Validation feedback')])
story.append(Spacer(1, 12))
story.append(p('A valid submission creates a record through POST /api/expenses. The API also validates the request and returns 400 for invalid data.'))

if (evidence / 'saving.jpg').exists():
    next_page()
    section('Income categories and saving', 'Choose Income to see Salary, Freelance and Other. Expense uses Food, Travel, Bills and Other.')
    story.append(picture('saving.jpg', width, 4.2 * inch))
    story.append(p('Sample test with a delayed save after pressing Escape.', caption))
    story.append(p('During the test, Escape kept the dialog open while saving. The dialog closed when the save completed, and the transaction list stayed visible during refresh.'))

next_page()
section('Editing and deleting', 'Existing records can be opened for editing. Deletion asks for confirmation before removing the selected record.')
pair([('edit.jpg','Edit transaction'), ('delete.jpg','Delete confirmation')])
story.append(Spacer(1, 12))
story.append(p('The dashboard sends PUT /api/expenses/:id to save changes and DELETE /api/expenses/:id to remove a record.'))

next_page()
section('Filtering and error messages', 'The category selector narrows the transaction list. A connection error displays a message with an option to retry.')
pair([('filter.jpg','Category filter'), ('error.jpg','Connection error state')])
story.append(Spacer(1, 12))
story.append(p('The filter can also be used with GET /api/expenses?category=Food. The summary cards continue to show the overall totals.'))

next_page()
section('API testing', 'The API provides five CRUD routes. The project includes automated tests and a Postman collection for repeating the requests.')
rows = [
    ['Method and path','Expected response'],
    ['GET /api/expenses','200 - list of records'],
    ['GET /api/expenses/:id','200 - record, or 404 if missing'],
    ['POST /api/expenses','201 - created, or 400 if invalid'],
    ['PUT /api/expenses/:id','200 - updated, 400 if invalid, 404 if missing'],
    ['DELETE /api/expenses/:id','200 - deleted, or 404 if missing'],
    ['GET /api/summary','200 - income, expense and balance'],
]
table = Table([[p(escape(cell), small) for cell in row] for row in rows],
              colWidths=[width * .43, width * .57], repeatRows=1, hAlign='LEFT')
table.setStyle(TableStyle([('BACKGROUND',(0,0),(-1,0),light),('GRID',(0,0),(-1,-1),.4,colors.HexColor('#c7d6ca')),
                           ('VALIGN',(0,0),(-1,-1),'TOP'),('TOPPADDING',(0,0),(-1,-1),6),('BOTTOMPADDING',(0,0),(-1,-1),5)]))
story.append(table)
story.append(Spacer(1, 12))
story.append(p('A server failure returns 500. The automated test suite includes a simulated server error alongside creation, reading, updating, deletion, filtering and validation.'))
story.append(p('To repeat the tests, run npm test from the project folder. The Postman collection is in docs/expenses.postman_collection.json.', small))

next_page()
section('Project delivery and AI use', 'The project separates the React dashboard from the Express API. MongoDB Atlas is the intended cloud store. Local development can also use a local data file.')
story.append(p('Version history', sub))
story.append(p('The source is in the GitHub repository linked on the first page. The commit history records the project development.'))
story.append(picture('github.jpg', width, 2.7 * inch))
story.append(p('GitHub repository page.', caption))
story.append(p('AI assistance', sub))
story.append(p('ChatGPT and Codex assisted with planning, implementation, testing and documentation. Requests included building a full-stack expense tracker, recommending a technology stack and making the interface clear and professional.'))
story.append(p('Local use', sub))
story.append(p('Open the project folder and run npm install, followed by npm run dev. Open the dashboard at http://localhost:5173. The API runs on port 3000.'))

def footer(canvas, doc):
    canvas.setStrokeColor(colors.HexColor('#d5e4d7'))
    canvas.line(.7 * inch, .55 * inch, A4[0] - .7 * inch, .55 * inch)
    canvas.setFont('Helvetica', 8)
    canvas.setFillColor(muted)
    canvas.drawString(.7 * inch, .34 * inch, 'Personal Expense Tracker | Muhammad Umar')
    canvas.drawRightString(A4[0] - .7 * inch, .34 * inch, str(doc.page))

SimpleDocTemplate(str(output), pagesize=A4, leftMargin=.7*inch, rightMargin=.7*inch,
                  topMargin=.7*inch, bottomMargin=.8*inch).build(story, onFirstPage=footer, onLaterPages=footer)
print('Submission PDF created:', output)
