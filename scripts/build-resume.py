from pathlib import Path
from html import escape
from io import BytesIO
import json
from fontTools.ttLib import TTFont as Font
from fontTools.varLib.instancer import instantiateVariableFont
from reportlab.platypus import SimpleDocTemplate, Paragraph, KeepTogether
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.colors import HexColor
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from pypdf import PdfReader

BASE = Path(__file__).resolve().parent.parent
OUT = BASE / 'public'
d = json.loads((BASE / 'lib/resume-data.json').read_text())
contributions = json.loads((BASE / 'lib/contributions.json').read_text())
# The site's own variable font, fixed at two weights.
for face, weight in [('Resume', 400), ('ResumeBold', 620)]:
    font = instantiateVariableFont(Font(BASE / 'app/(site)/fonts/mona-sans.woff2'), {'wght': weight, 'wdth': 100})
    font.flavor = None
    font['name'].setName('MonaSans-' + face, 6, 3, 1, 0x409)  # PDF readers tell the weights apart by this name
    font['name'].setName('MonaSans-' + face, 6, 1, 0, 0)
    file = BytesIO()
    font.save(file)
    file.seek(0)
    pdfmetrics.registerFont(TTFont(face, file))
pdfmetrics.registerFontFamily('Resume', normal='Resume', bold='ResumeBold')
body = ParagraphStyle('body', fontName='Resume', fontSize=9.1, leading=11.3, textColor=HexColor('#20262c'), spaceAfter=2)
section = ParagraphStyle('section', parent=body, fontName='ResumeBold', fontSize=11, leading=14, textColor=HexColor('#07090b'), spaceBefore=7, spaceAfter=2)
role = ParagraphStyle('role', parent=body, fontName='ResumeBold', spaceBefore=3, spaceAfter=1)
bullet = ParagraphStyle('bullet', parent=body, leftIndent=8, firstLineIndent=-8, spaceAfter=2)
name = ParagraphStyle('name', parent=body, fontName='ResumeBold', fontSize=28, leading=32, spaceAfter=3)
headline = ParagraphStyle('headline', parent=body, fontName='ResumeBold', fontSize=11, leading=14, spaceAfter=5)
contact = ParagraphStyle('contact', parent=body, fontSize=9.6, leading=12.5, spaceAfter=2)
summary = ParagraphStyle('summary', parent=body, fontSize=10.6, leading=14, textColor=HexColor('#07090b'), spaceBefore=6, spaceAfter=3)
story = []
def p(s, style=body): return Paragraph(s, style)
def heading(s): story.append(p(s, section))
def link(label, url): return f'<link href="{escape(url, quote=True)}">{escape(label)}</link>'
story += [p(d['name'], name), p(escape(d['headline']), headline),
          p(' | '.join([d['location'], link(d['email'], 'mailto:' + d['email']), link('whiteye.in', 'https://whiteye.in'), link('github.com/maskjelly', 'https://github.com/maskjelly'), link('x.com/aaryantwt', 'https://x.com/aaryantwt')]), contact)]
current = d['experience'][0]
story.append(p(escape(d['summary']), summary))
heading('Experience')
for e in d['experience']:
    title = ' | '.join([e['role'], e['company'], e['period']] + ([e['location']] if 'location' in e else []))
    story.append(KeepTogether([p(escape(title), role), p('- ' + escape(e['bullets'][0]), bullet)]))
    story += [p('- ' + escape(b), bullet) for b in e['bullets'][1:]]
heading('Selected projects')
pdf_projects = [project for project in d['projects'] if project.get('pdf', True)]
for project in pdf_projects:
    description = project['description']
    if project.get('pdfExtra'):
        description += ' ' + project['pdfExtra']
    story.append(p(f'<b>{link(project["name"], project["url"])} | {escape(project["stack"])}.</b> {escape(description)}'))
heading('Open source')
display_names = {'atuin': 'Atuin', 'podman-desktop': 'Podman Desktop', 'webtui': 'WebTUI'}
credits = ', '.join(link(display_names.get(r['name'], r['name']), r['url']) + f' ({r["stars"]:,} stars)' for r in contributions['repositories'][:5])
story.append(p('<b>Contributor: ' + f'{contributions["totalMerged"]} merged PRs across {contributions["repositoryCount"]} repositories.</b> ' + credits + f'; 27 PRs in termlens. Star counts: {contributions["checked"]}.'))
heading('Technical skills')
for skill in d['skills']: story.append(p(f'<b>{escape(skill["label"])}:</b> {escape(skill["value"])}'))
heading('Education & recognition')
story += [p(escape(d['education'])), p(escape(d['honors'][d['honors'].index('3x National Math'):]))]
pdf = OUT / 'Aaryan-Singh-Resume.pdf'
SimpleDocTemplate(str(pdf), pagesize=(612, 792), leftMargin=42, rightMargin=42, topMargin=24, bottomMargin=20,
                  title='Aaryan Singh | Founding Engineer', author=d['name']).build(story)
reader = PdfReader(pdf)
assert len(reader.pages) == 1
text = ' '.join(reader.pages[0].extract_text().split())
for term in [current['company'], current['period'], 'instantKV', '95.13%', '14.34 MiB', '85.20%', 'OpenCode', f'{contributions["totalMerged"]} merged', 'MailTime', 'ReferRush', '1.34M', 'Education', f'{contributions["repositories"][0]["stars"]:,} stars', 'Extraordinary.club', 'University of Waterloo', '3x National Math Olympiad silver (ages 15–16)']:
    assert term in text, term
links = [a.get_object().get('/A', {}).get('/URI') for a in reader.pages[0].get('/Annots', [])]
assert all(project['url'] in links for project in pdf_projects)
print(f'{len(reader.pages)} page; {len(text.split())} words; {len(links)} clickable links')
