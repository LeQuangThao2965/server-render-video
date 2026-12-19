"""Typeset the nine stories with the host's installed fonts. Uses ReportLab."""
from pathlib import Path
import json, math, os
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfbase import pdfmetrics as fm
from reportlab.lib.utils import simpleSplit

ROOT = Path(__file__).resolve().parent
out = ROOT / 'output' / 'pdf' / 'Nine-Lives.pdf'
out.parent.mkdir(exist_ok=True, parents=True)
books = [json.loads(f.read_text(encoding='utf-8')) for f in sorted(ROOT.glob('0?-*/beat_sheet.json'))]
assert len(books)==9
for k,v in [('Book','georgia'),('Display','georgiab'),('Sans','segoeuib'),('Italic','georgiai')]:
    fm.registerFont(TTFont(k,str(Path(os.environ.get('WINDIR','C:/Windows')) / 'Fonts' / (v+'.ttf'))))
W,H,M=432,756,32
c = canvas.Canvas(str(out),pagesize=(W,H),pageCompression=1)
c.setTitle('Nine Lives')
c.setAuthor('Shorts Studio')
c.setSubject('Nine short stories in three movements')
palettes=[('#fff9ef','#922e2c','#332324','#e5c0aa','SAD STORIES'),
          ('#f3f9f6','#11615a','#132d2b','#a9d3c5','FEVER DREAMS'),
          ('#fcf4e5','#8b4519','#292126','#e5bb79','BEAST MODE')]
def fill(col): c.setFillColor(HexColor(col))
def pen(col, width=1): c.setStrokeColor(HexColor(col)); c.setLineWidth(width)
def mark(x,y,s,font,size,color,align='left'):
    c.setFont(font,size); fill(color)
    {'left':c.drawString,'right':c.drawRightString,'center':c.drawCentredString}[align](x,y,s)
def walk(coords,closed=False,solid=False):
    p=c.beginPath()
    p.moveTo(*coords[0])
    for point in coords[1:]: p.lineTo(*point)
    if closed: p.close()
    c.drawPath(p,stroke=1,fill=int(solid))
def symbol(n):
    c.saveState()
    c.translate(W-M-26,H-72)
    c.setLineCap(1); c.setLineJoin(1)
    pen(light,.75)
    for r in (23,25):c.circle(0,0,r)
    fill(accent); pen(accent,1.55)
    if n==1:
        for x in (-7,7):
            c.saveState();c.translate(x,-1);c.rotate(23 if x>0 else -23)
            c.ellipse(-4,-12,4,12)
            c.ellipse(-1,-4,1,4,fill=1)
            c.restoreState()
        for x,y in [(-6,17),(0,19),(6,17)]: c.line(x*.60,12,x,y)
    elif n==2:
        for x in (-11,11): c.circle(x,-4,7.5)
        walk([(-11,-4),(-5,6),(1,-4),(-11,-4)])
        walk([(1,-4),(8,6),(-5,6),(-7,10),(-4,10)])
        walk([(11,-4),(7,10),(12,10)])
        c.line(-10,10,-5,10)
    elif n==3:
        c.circle(-2,3,11,stroke=0,fill=1)
        fill(paper); c.circle(3,8,10,stroke=0,fill=1)
        for x,y,r in [(9,6,2),(-11,12,1.3),(15,0,1)]: c.line(x-r,y,x+r,y);c.line(x,y-r,x,y+r)
        walk([(-13,-12),(-6,-9),(-1,-12),(6,-8),(13,-12)])
    elif n==4:
        p=c.beginPath();p.moveTo(-16,0);p.curveTo(-16,12,1,9,3,2);p.curveTo(7,-3,12,-3,11,4);p.lineTo(8,8);p.lineTo(14,7);p.lineTo(18,10);p.curveTo(18,-5,10,-10,-2,-10);p.curveTo(-10,-10,-16,-6,-16,0);p.close();c.drawPath(p,stroke=0,fill=1)
        fill(paper);c.circle(-10,0,1.35,stroke=0,fill=1)
        c.bezier(-4,10,-5,15,-8,15,-9,15);c.bezier(-3,10,-2,15,0,16,2,15)
        c.line(-9,-14,8,-14)
    elif n==5:
        c.rect(-12,-12,21,24)
        fill(paper);c.rect(-3,-14,14,21,stroke=0,fill=1)
        pen(accent,2.5);c.circle(2,7,2.2,stroke=0,fill=0);fill(accent);c.circle(2,7,2.2,stroke=0,fill=1)
        walk([(-7,1),(-2,4),(6,1),(10,4)])
        walk([(-1,3),(-4,-3),(3,-6),(2,-12)])
        walk([(-4,-3),(-8,-7),(-13,-6)])
        pen('#b42e20',3);c.line(2,-12,6,-12)
    elif n==6:
        c.saveState();c.rotate(-18)
        for x,y,r in [(-11,3,3),(-5,10,3.3),(4,11,3.5),(11,4,3.2)]:c.ellipse(x-r,y-r*1.3,x+r,y+r*1.3,fill=1,stroke=0)
        p=c.beginPath();p.moveTo(0,-10);p.curveTo(-23,-18,-9,2,0,2);p.curveTo(9,2,23,-18,0,-10);p.close();c.drawPath(p,stroke=0,fill=1)
        c.restoreState()
    elif n==7:
        walk([(-12,-6),(-16,8),(-7,2),(0,12),(7,2),(16,8),(12,-6)],True,False)
        for x,y in [(-16,9),(0,13),(16,9)]:c.circle(x,y,1.3,fill=1)
        c.line(-11,-10,11,-10)
        c.circle(0,-1,2,fill=1)
    elif n==8:
        c.saveState();c.rotate(-12)
        p=c.beginPath();p.moveTo(-6,-15);p.lineTo(-6,-10);p.lineTo(-15,0);p.curveTo(-17,5,-13,5,-8,1)
        for x,h in [(-8,10),(-3.5,14),(1,12),(5.5,8)]:
            p.lineTo(x,h);p.curveTo(x,h+3,x+4.5,h+3,x+4.5,h);p.lineTo(x+4.5,2)
        p.lineTo(10,-3);p.lineTo(6,-10);p.lineTo(6,-15);p.close();c.drawPath(p,fill=0,stroke=1);c.line(-6,-10,6,-10)
        c.restoreState()
    elif n==9:
        c.saveState();c.rotate(24)
        c.circle(0,0,11,fill=1,stroke=0)
        pen(accent,1.3);c.ellipse(-19,-4,19,4)
        pen(paper,1.6);c.bezier(-10,-3,-3,-4.5,4,-4.5,10,-3)
        fill(accent);c.circle(10,12,2,fill=1,stroke=0)
        c.restoreState()
    c.restoreState()

for b in books:
    i=b['id'];paper,accent,ink,light,group=palettes[(i-1)//3]
    c.bookmarkPage(b['slug']);c.addOutlineEntry(b['title'],b['slug'])
    fill(paper);c.rect(0,0,W,H,fill=1,stroke=0)
    fill(accent);c.rect(0,H-5,W,5,fill=1,stroke=0)
    mark(M,H-30,'N I N E    L I V E S', 'Sans',9,accent)
    mark(W-M,H-30,group,'Sans',9,accent,'right')
    pen(light,.8);c.line(M,H-39,W-M,H-39)
    symbol(i)
    title=b['title']
    lines={2:['The Slowest Race','on Our Street'],5:['The Man in','the Exit Sign'],7:['The Eleven-Second','King']}.get(i,[title])
    size=29 if len(lines)==1 else 25
    assert max(fm.stringWidth(l,'Display',size) for l in lines)<W-2*M-55
    top=H-(79 if len(lines)==1 else 67)
    for line in lines:
        mark(M,top,line,'Display',size,accent);top-=size*1.11
    top-=6
    paras=b['story'].split('\n\n')
    for step in range(24):
        body=14.7-step*.12
        gap=body*.51
        lead=body*1.345
        text=[simpleSplit(t,'Book',body,W-2*M) for t in paras]
        final=top-(sum(map(len,text))-1)*lead-(len(paras)-1)*gap
        if final>56:break
    assert final>50, (i,final)
    extra = min(1.0, (final-57)/len(paras))
    for para in text:
        for line in para:
            mark(M,top,line,'Book',body,ink)
            top-=lead
        top-=gap+extra
    pen(light,.8); c.line(M,37,W-M,37)
    for j in range(9):
        fill(accent if i==1+j else light)
        c.circle(M+2+j*10+(j//3)*6,22,2.7 if j+1==i else 1.65,stroke=0,fill=1)
    mark(W-M,18,f'{i:02}    /    09','Sans',9,accent,'right')
    print(i,b['title'],round(body,2),round(top+lead+gap+extra))
    c.showPage()
c.save()
print(out)
