"""Export the editable report to PDF when Word's PDF export is unavailable."""
from pathlib import Path
from xml.sax.saxutils import escape
from docx import Document
from docx.table import Table
from docx.text.paragraph import Paragraph
from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import inch
from reportlab.platypus import SimpleDocTemplate, Paragraph as P, Table as T, TableStyle, PageBreak

folder = Path(__file__).resolve().parents[2]
source = folder / '034_Muhammad_Umar_Final.docx'
target = folder / '034_Muhammad_Umar_Final.pdf'
document = Document(source)
body = ParagraphStyle('Body', fontName='Times-Roman', fontSize=12, leading=14.5, spaceAfter=6)
title = ParagraphStyle('Title', parent=body, fontName='Times-Bold', fontSize=23, leading=28, textColor=colors.HexColor('#173f37'), spaceAfter=15)
h1 = ParagraphStyle('Heading', parent=body, fontName='Times-Bold', fontSize=16, leading=20, textColor=colors.HexColor('#173f37'), spaceBefore=10, spaceAfter=7, keepWithNext=True)
h2 = ParagraphStyle('Subheading', parent=h1, fontSize=13, leading=16, spaceBefore=6, spaceAfter=3)
cell_style = ParagraphStyle('Cell', parent=body, fontSize=10, leading=12, spaceAfter=0)
story = []
for element in document.element.body:
    if element.tag.endswith('}p'):
        paragraph = Paragraph(element, document)
        if element.xpath('.//w:br[@w:type="page"]'):
            story.append(PageBreak())
            continue
        if not paragraph.text.strip():
            continue
        style = {'Title': title, 'Heading 1': h1, 'Heading 2': h2}.get(paragraph.style.name, body)
        content = escape(paragraph.text).replace('—', '-').replace('–', '-')
        if paragraph.runs and all(run.italic for run in paragraph.runs):
            content = '<i>' + content + '</i>'
        if paragraph.style.name == 'List Bullet':
            content = '- ' + content
        story.append(P(content, style))
    elif element.tag.endswith('}tbl'):
        table = Table(element, document)
        rows = [[P(escape(cell.text), cell_style) for cell in row.cells] for row in table.rows]
        widths = [2.6, 1.5, 1.1, 1.3] if len(rows[0]) == 4 else [2.6, 3.9]
        t = T(rows, colWidths=[width * inch for width in widths], repeatRows=1, hAlign='LEFT')
        t.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#e5eee7')),
            ('GRID', (0, 0), (-1, -1), 0.4, colors.HexColor('#cbd7cd')),
            ('VALIGN', (0, 0), (-1, -1), 'TOP'),
            ('TOPPADDING', (0, 0), (-1, -1), 5),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 5)
        ]))
        story.append(t)

def footer(canvas, doc):
    canvas.setFont('Times-Roman', 10)
    canvas.setFillColor(colors.HexColor('#647268'))
    canvas.drawString(inch, 0.5 * inch, 'Personal Expense Tracker - Draft')
    canvas.drawRightString(7.5 * inch, 0.5 * inch, str(doc.page))

SimpleDocTemplate(str(target), pagesize=letter, leftMargin=inch, rightMargin=inch,
                  topMargin=0.85 * inch, bottomMargin=0.85 * inch).build(story, onFirstPage=footer, onLaterPages=footer)
