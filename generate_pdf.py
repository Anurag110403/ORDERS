from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Preformatted
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.pagesizes import letter
import re

in_path = 'README.md'
out_path = 'ORDERS-Documentation.pdf'
text = open(in_path, 'r', encoding='utf8').read().splitlines()
styles = getSampleStyleSheet()
styles['Heading1'].fontSize = 20
styles['Heading1'].spaceAfter = 12
styles['Heading2'].fontSize = 16
styles['Heading2'].spaceAfter = 10
styles['Heading3'].fontSize = 14
styles['Heading3'].spaceAfter = 8
styles['Code'].fontName = 'Courier'
styles['Code'].fontSize = 9
styles['Code'].leading = 12
styles['Code'].leftIndent = 12
styles['Code'].borderWidth = 0.5
styles['Code'].borderPadding = 6
styles['Code'].backColor = '#f7f7f7'
styles['BodyText'].fontSize = 11
styles['BodyText'].leading = 14
styles['BodyText'].spaceAfter = 6

story = []
code_mode = False
code_lines = []

for line in text:
    if line.strip() == '':
        if code_mode:
            code_lines.append('')
        else:
            story.append(Spacer(1, 4))
        continue
    if line.startswith('```'):
        if code_mode:
            story.append(Preformatted('\n'.join(code_lines), styles['Code']))
            code_mode = False
            code_lines = []
        else:
            code_mode = True
        continue
    if code_mode:
        code_lines.append(line)
        continue
    if line.startswith('# '):
        story.append(Paragraph(line[2:].strip(), styles['Heading1']))
        continue
    if line.startswith('## '):
        story.append(Paragraph(line[3:].strip(), styles['Heading2']))
        continue
    if line.startswith('### '):
        story.append(Paragraph(line[4:].strip(), styles['Heading3']))
        continue
    if re.match(r'-\s+', line):
        story.append(Paragraph('• ' + line[2:].strip(), styles['BodyText']))
        continue
    story.append(Paragraph(line.strip(), styles['BodyText']))

with open(out_path, 'wb') as f:
    doc = SimpleDocTemplate(f, pagesize=letter, rightMargin=36, leftMargin=36, topMargin=36, bottomMargin=36)
    doc.build(story)

print(f'Created PDF: {out_path}')
