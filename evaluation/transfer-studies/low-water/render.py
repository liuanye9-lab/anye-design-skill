"""Original, editable-layout promotional print proof; not a webpage or browser capture.

Requirements: reportlab, Poppler and the original JPEG plus two OFL font families.
Use --font-dir with the Barlow Condensed and Space Grotesk TTF files if needed.
The rendering is deterministic given these dependencies.
"""
from pathlib import Path
from argparse import ArgumentParser
from reportlab.pdfgen.canvas import Canvas
from reportlab.lib.colors import HexColor
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.utils import ImageReader

HERE = Path(__file__).resolve().parent
P = ArgumentParser()
P.add_argument("--font-dir", type=Path, default=Path("/usr/share/fonts/truetype/artifacts"))
P.add_argument("--out", type=Path, required=True)
args = P.parse_args()
args.out.mkdir(parents=True, exist_ok=True)
for name, family, file in [
    ("Display", "barlow-condensed", "BarlowCondensed_700Bold.ttf"),
    ("Regular", "space-grotesk", "SpaceGrotesk_400Regular.ttf"),
    ("Strong", "space-grotesk", "SpaceGrotesk_700Bold.ttf"),
]:
    choices = [args.font_dir / family / file, args.font_dir / file]
    font = next((path for path in choices if path.exists()), None)
    if not font:
        raise FileNotFoundError(file)
    pdfmetrics.registerFont(TTFont(name, str(font)))

paper = "#EEEDE5"
ink = "#142D37"
amber = "#E8BD65"
sub = "#43535A"
photo = ImageReader(str(HERE / "assets/estuary.jpg"))

def fill(c, color):
    c.setFillColor(HexColor(color))

def rect(c, x, y, w, h, color):
    fill(c, color)
    c.rect(x, c._pagesize[1] - y - h, w, h, stroke=0, fill=1)

def line(c, x1, y1, x2, y2, color, width=1):
    c.setStrokeColor(HexColor(color))
    c.setLineWidth(width)
    H = c._pagesize[1]
    c.line(x1, H-y1, x2, H-y2)

def txt(c, x, y, value, size, font="Regular", color=ink, align="left"):
    fill(c, color)
    c.setFont(font, size)
    width = pdfmetrics.stringWidth(value, font, size)
    left = x-width if align == "right" else x
    assert 0 <= left and left + width <= c._pagesize[0] + .1, (value, left, width)
    c.drawString(left, c._pagesize[1]-y, value)

def picture(c, x, y, w, h, anchor=.24):
    # Cover crop anchored toward the human subject in the upper part of the original.
    iw, ih = photo.getSize()
    scale=max(w/iw,h/ih)
    dw,dh=iw*scale,ih*scale
    H=c._pagesize[1]
    c.saveState()
    p=c.beginPath()
    p.rect(x,H-y-h,w,h)
    c.clipPath(p,stroke=0,fill=0)
    c.drawImage(photo, x+(w-dw)/2, H-y-dh+(dh-h)*anchor, dw, dh)
    c.restoreState()

def title(c, x, y, right, size, shift):
    # A deliberate difference in baseline evokes a shifting waterline.
    # Wide letterforms are not stretched to fit.
    txt(c, x, y, "LOW", size, "Display")
    txt(c, right, y+shift, "WATER", size, "Display", align="right")
    lw = x + pdfmetrics.stringWidth("LOW", "Display", size)
    rw = right - pdfmetrics.stringWidth("WATER", "Display", size)
    assert rw-lw >= 10, (rw,lw)

# Poster for an environmental arts concept: a distant glance.
c=Canvas(str(args.out/"poster.pdf"), pagesize=(700,980), invariant=1)
rect(c,0,0,700,980,paper)
txt(c,28,37,"A FIELD EXHIBITION",14,"Strong")
title(c,26,151,674,141,25)
txt(c,28,206,"The changing edge of land and sea.",21,"Regular")
picture(c,0,230,700,550,.20)
rect(c,0,780,700,200,ink)
rect(c,28,806,38,4,amber)
txt(c,28,853,"17-19 OCT 2026",45,"Display",paper)
txt(c,30,884,"Harbour Field Station",21,"Strong",paper)
txt(c,30,910,"Exhibition + listening walks",17,"Regular",paper)
line(c,376,806,376,920,"#667880",.7)
txt(c,402,838,"Saturday 17 October",15,"Regular",paper)
txt(c,402,864,"10:30-11:30  Listening walk",15,"Strong",paper)
txt(c,402,891,"Free entry",17,"Strong",amber)
txt(c,30,958,"FICTIONAL EXHIBITION / DESIGN STUDY",11,"Regular","#C4CFCC")
c.showPage()
c.save()

# Mobile event invitation / information specimen, not a browser or UI implementation.
# Same identity, different job: decide what the session is and when/where to meet.
c=Canvas(str(args.out/"invitation.pdf"),pagesize=(390,844),invariant=1)
rect(c,0,0,390,844,paper)
txt(c,20,29,"FIELD EXHIBITION",12,"Strong")
txt(c,370,29,"17-19 OCT 2026",12,"Strong",align="right")
title(c,20,84,251,53,9)
line(c,20,119,370,119,"#AEB8B5",.8)
txt(c,20,150,"SAT 17 OCT",13,"Strong")
txt(c,20,197,"Shoreline",39,"Strong")
txt(c,20,241,"listening walk.",39,"Strong")
rect(c,20,267,350,193,ink)
rect(c,36,285,34,3,amber)
txt(c,36,318,"10:30-11:30",25,"Strong",paper)
txt(c,354,317,"Free entry",15,"Strong",amber,"right")
line(c,36,337,354,337,"#667880",.7)
txt(c,36,366,"Meeting point",13,"Regular","#C4CFCC")
txt(c,36,394,"Harbour Field Station",21,"Strong",paper)
txt(c,36,423,"Outdoor guided session · 1 hour",14,"Regular",paper)
picture(c,20,484,350,244,.15)
txt(c,21,758,"Explore an estuary through sound",16)
txt(c,21,781,"and observation with a guide.",16)
txt(c,20,825,"FICTIONAL EVENT / NO LIVE BOOKING",11,"Regular",sub)
c.showPage()
c.save()
