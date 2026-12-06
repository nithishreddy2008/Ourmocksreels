#!/usr/bin/env python3
"""Build the PATH lead-magnet PDF: diagrams (diagram-design, OurMocks profile) + 6-page A4 HTML.

Run:  python3 build.py && sh export.sh
"""
from pathlib import Path

HERE = Path(__file__).parent
DIA = HERE / "diagrams"
DIA.mkdir(exist_ok=True)

# OurMocks diagram-design profile tokens
PAPER, PAPER2, INK, MUTED, SOFT = "#f6f7fb", "#e9edf7", "#071a4d", "#43516d", "#53617c"
RULE, RULE_SOLID, ACCENT, ACCENT_TINT = "rgba(7,26,77,0.12)", "#d3daea", "#1f5eff", "rgba(31,94,255,0.08)"
CORAL, CORAL_INK, WHITE = "#ff704d", "#c2410c", "#ffffff"
EXAM = {"cuet": ("#1f5eff", "#edf2ff"), "iat": ("#071a4d", "#e9edf7"),
        "nest": ("#406900", "#eef8da"), "comedk": ("#a63b22", "#fff0e9")}
SANS, MONO, SERIF = "'Bricolage Grotesque', sans-serif", "'DM Mono', monospace", "'Newsreader', serif"


def t(x, y, s, size=12, fill=INK, fam=SANS, anchor="start", weight=None, ls=None, style=None):
    a = f' font-weight="{weight}"' if weight else ""
    a += f' letter-spacing="{ls}"' if ls else ""
    a += f' font-style="{style}"' if style else ""
    return f'<text x="{x}" y="{y}" fill="{fill}" font-size="{size}" font-family="{fam}" text-anchor="{anchor}"{a}>{s}</text>'


def svg(vid, w, h, title, desc, body, extra=""):
    return (f'<svg viewBox="0 0 {w} {h}" xmlns="http://www.w3.org/2000/svg" role="img" '
            f'aria-labelledby="{vid}-title {vid}-desc"{extra}>\n'
            f'<title id="{vid}-title">{title}</title>\n<desc id="{vid}-desc">{desc}</desc>\n'
            f'<rect width="{w}" height="{h}" fill="{WHITE}"/>\n{body}\n</svg>')


# ---------- 1. Unit grids: out of 100 registrants, how many get the seat ----------
def unit_grid(vid, eyebrow, filled, fill_label, empty_label, title, desc):
    w, h, x0, y0, c, g = 300, 340, 32, 52, 20, 4
    body = [t(x0, 30, eyebrow, 11, MUTED, MONO, ls="0.12em")]
    for i in range(100):
        r, k = divmod(i, 10)
        x, y = x0 + k * (c + g), y0 + r * (c + g)
        if i < filled:
            body.append(f'<rect x="{x}" y="{y}" width="{c}" height="{c}" rx="2" fill="{INK}"/>')
        else:
            body.append(f'<rect x="{x}" y="{y}" width="{c}" height="{c}" rx="2" fill="{PAPER}" stroke="{RULE_SOLID}" stroke-width="1"/>')
    ly = y0 + 236 + 20  # legend row
    body.append(f'<line x1="{x0}" y1="{ly}" x2="{x0+236}" y2="{ly}" stroke="{RULE}" stroke-width="0.8"/>')
    body.append(f'<rect x="{x0}" y="{ly+12}" width="12" height="12" rx="2" fill="{INK}"/>')
    body.append(t(x0 + 18, ly + 22, fill_label, 11, INK))
    body.append(f'<rect x="{x0+128}" y="{ly+12}" width="12" height="12" rx="2" fill="{PAPER}" stroke="{RULE_SOLID}"/>')
    body.append(t(x0 + 146, ly + 22, empty_label, 11, MUTED))
    extra = f' data-unit-grid="true" data-unit-total="100" data-unit-filled="{filled}" data-unit-rows="10" data-unit-columns="10"'
    return svg(vid, w, h, title, desc, "\n".join(body), extra)


grid_jee = unit_grid("grid-jee", "JEE MAIN 2026 → IIT", 1, "IIT seat", "no IIT seat",
                     "JEE Main 2026: about 1 in 100 registrants gets an IIT seat",
                     "Waffle of 100 squares; 1 filled. 16,04,854 registered for JEE Main 2026; IITs had 18,826 seats, about 1 seat per 85 registrants.")
grid_neet = unit_grid("grid-neet", "NEET UG 2026 → MBBS", 6, "MBBS seat", "no MBBS seat",
                      "NEET UG 2026: about 6 in 100 candidates get an MBBS seat",
                      "Waffle of 100 squares; 6 filled. About 22.79 lakh registered for NEET UG 2026 for about 1,40,664 MBBS seats.")

# ---------- 2. Tree: after Class 12, five doors ----------
def tree():
    w, h = 640, 292
    b = []
    root = (232, 16, 176, 60)
    kids = [  # key, line1, line2, number, numlabel, leads
        (None, "JEE Main", "+ NEET UG", "18,826", "IIT SEATS", "+ 1.4 lakh MBBS"),
        ("cuet", "CUET UG", "2027", "~71,600", "DU SEATS ALONE", "B.Sc · BA · B.Com"),
        ("iat", "IAT", "2027", "2,343", "SEATS · 7 IISERS", "5-year BS-MS"),
        ("nest", "NEST", "2027", "257", "NISER + CEBS", "5-yr Int. M.Sc"),
        ("comedk", "COMEDK UGET", "2027", "~24,600", "KARNATAKA SEATS", "B.E. / B.Tech"),
    ]
    kw, gap, ky, kh = 116, 9, 128, 148
    xs = [12 + i * (kw + gap) for i in range(5)]
    cx = [x + kw // 2 for x in xs]
    # connectors first (orthogonal bus)
    b.append(f'<line x1="320" y1="76" x2="320" y2="104" stroke="{MUTED}" stroke-width="1"/>')
    b.append(f'<line x1="{cx[0]}" y1="104" x2="{cx[-1]}" y2="104" stroke="{MUTED}" stroke-width="1"/>')
    for c in cx:
        b.append(f'<line x1="{c}" y1="104" x2="{c}" y2="{ky}" stroke="{MUTED}" stroke-width="1"/>')
    # root (accent)
    x, y, rw, rh = root
    b.append(f'<rect x="{x}" y="{y}" width="{rw}" height="{rh}" fill="{PAPER}"/>')
    b.append(f'<rect x="{x}" y="{y}" width="{rw}" height="{rh}" rx="6" fill="{ACCENT_TINT}" stroke="{ACCENT}" stroke-width="1.5"/>')
    b.append(t(320, y + 27, "You, after Class 12", 14, INK, weight=650, anchor="middle"))
    b.append(t(320, y + 46, "PCM / PCB · 2027", 10.5, ACCENT, MONO, anchor="middle"))
    for (key, l1, l2, num, nl, leads), x, c in zip(kids, xs, cx):
        crowd = key is None
        b.append(f'<rect x="{x}" y="{ky}" width="{kw}" height="{kh}" fill="{PAPER}"/>')
        if crowd:
            b.append(f'<rect x="{x}" y="{ky}" width="{kw}" height="{kh}" rx="6" fill="{PAPER2}" stroke="{MUTED}" stroke-width="1" stroke-dasharray="5,4"/>')
            b.append(f'<rect x="{x+8}" y="{ky+10}" width="72" height="16" rx="2" fill="{WHITE}" stroke="{RULE_SOLID}"/>')
            b.append(t(x + 44, ky + 22, "CROWDED", 9, MUTED, MONO, anchor="middle", ls="0.1em"))
        else:
            ink, tint = EXAM[key]
            b.append(f'<rect x="{x}" y="{ky}" width="{kw}" height="{kh}" rx="6" fill="{WHITE}" stroke="{RULE_SOLID}" stroke-width="1"/>')
            b.append(f'<rect x="{x+8}" y="{ky+10}" width="56" height="16" rx="2" fill="{tint}"/>')
            b.append(t(x + 36, ky + 22, "DOOR", 9, ink, MONO, anchor="middle", ls="0.1em"))
        b.append(t(x + 10, ky + 48, l1, 13.5, INK, weight=650))
        b.append(t(x + 10, ky + 65, l2, 13.5, INK, weight=650))
        b.append(f'<line x1="{x+10}" y1="{ky+78}" x2="{x+kw-10}" y2="{ky+78}" stroke="{RULE}" stroke-width="1"/>')
        b.append(t(x + 10, ky + 104, num, 23, INK, SERIF, weight=600))
        b.append(t(x + 10, ky + 120, nl, 8.6, SOFT, MONO, ls="0.04em"))
        b.append(t(x + 10, ky + 138, leads, 10.5, MUTED))
    return svg("tree", w, h, "After Class 12: JEE Main and NEET, plus four more doors",
               "Tree from 'You, after Class 12' to five options: JEE Main + NEET (18,826 IIT seats, 1.4 lakh MBBS), CUET UG 2027 (about 71,600 DU seats), IAT 2027 (2,343 seats in 7 IISERs), NEST 2027 (257 seats, NISER + CEBS), COMEDK UGET 2027 (about 24,600 seats). 2026 seat figures.",
               "\n".join(b))


# ---------- 3. Timeline Jan–Jul 2027 ----------
def timeline():
    w, h = 640, 286
    base, x0, x1 = 136, 40, 600
    days = 181
    X = lambda d: round(x0 + (x1 - x0) * d / days)
    months = [("JAN", 0), ("FEB", 31), ("MAR", 59), ("APR", 90), ("MAY", 120), ("JUN", 151), ("JUL", 181)]
    b = []
    # month bands (alternate) + ticks
    for i, (m, d) in enumerate(months[:-1]):
        if i % 2 == 0:
            b.append(f'<rect x="{X(d)}" y="{base-6}" width="{X(months[i+1][1])-X(d)}" height="12" fill="{PAPER}"/>')
    b.append(f'<line x1="{x0}" y1="{base}" x2="{x1}" y2="{base}" stroke="{INK}" stroke-opacity="0.35" stroke-width="1"/>')
    for m, d in months:
        b.append(f'<line x1="{X(d)}" y1="{base-6}" x2="{X(d)}" y2="{base+6}" stroke="{INK}" stroke-opacity="0.35" stroke-width="1"/>')
    for i, (m, d) in enumerate(months[:-1]):
        b.append(t((X(d) + X(months[i+1][1])) // 2, base + 22, m, 10, SOFT, MONO, anchor="middle", ls="0.12em"))
    # events: (start_day, end_day or None, side, tier, anchor, line1, line2, focal)
    ev = [
        (21, 29, "up", 1, "middle", "JEE Main 2027 · S1", "22–30 Jan · notified", True),
        (91, None, "down", 1, "middle", "JEE Main · S2", "April*", False),
        (122, None, "up", 1, "end", "NEET UG 2027", "early May*", False),
        (128, None, "down", 2, "middle", "COMEDK UGET 2027", "May*", False),
        (131, 150, "up", 2, "middle", "CUET UG 2027", "May*", False),
        (156, None, "down", 1, "start", "NEST 2027", "early June*", False),
        (157, None, "up", 1, "start", "IAT 2027", "June*", False),
    ]
    tiers = {("up", 1): 96, ("up", 2): 52, ("down", 1): 186, ("down", 2): 230}
    labels, marks = [], []
    for s, e, side, tier, anchor, l1, l2, focal in ev:
        xm = X(s) if e is None else (X(s) + X(e)) // 2
        ty = tiers[(side, tier)]
        col = ACCENT if focal else MUTED
        drop = (ty + 20, base - 8) if side == "up" else (base + 8, ty - 16)
        labels.append(f'<line x1="{xm}" y1="{drop[0]}" x2="{xm}" y2="{drop[1]}" stroke="{col}" stroke-width="1" stroke-opacity="0.7"/>')
        if e is not None:
            marks.append(f'<line x1="{X(s)}" y1="{base}" x2="{X(e)}" y2="{base}" stroke="{col}" stroke-width="5" stroke-linecap="round"/>')
        if focal:
            marks.append(f'<circle cx="{xm}" cy="{base}" r="6" fill="{ACCENT}" stroke="{INK}" stroke-width="1"/>')
        else:
            marks.append(f'<circle cx="{xm}" cy="{base}" r="4.5" fill="{WHITE}" stroke="{MUTED}" stroke-width="1.5"/>')
        tx = xm + (6 if anchor == "start" else -6 if anchor == "end" else 0)
        if anchor != "middle":
            tx = xm - 4 if anchor == "start" else xm + 4
        labels.append(t(tx, ty, l1, 12, ACCENT if focal else INK, weight=650, anchor=anchor))
        labels.append(t(tx, ty + 14, l2, 10, ACCENT if focal else SOFT, MONO, anchor=anchor))
    b += labels + marks
    ly = 256
    b.append(f'<line x1="{x0}" y1="{ly}" x2="{x1}" y2="{ly}" stroke="{RULE}" stroke-width="0.8"/>')
    b.append(f'<circle cx="{x0+6}" cy="{ly+16}" r="5" fill="{ACCENT}" stroke="{INK}" stroke-width="1"/>')
    b.append(t(x0 + 18, ly + 20, "dates notified for 2027", 10.5, INK))
    b.append(f'<circle cx="{x0+196}" cy="{ly+16}" r="4.5" fill="{WHITE}" stroke="{MUTED}" stroke-width="1.5"/>')
    b.append(t(x0 + 208, ly + 20, "* expected window, based on the 2026 exam dates", 10.5, MUTED))
    return svg("timeline", w, h, "The 2027 entrance exam calendar, January to June",
               "Timeline January to July 2027. JEE Main Session 1 on 22 to 30 January is notified. Expected from the 2026 pattern: JEE Main Session 2 in April, NEET UG early May, COMEDK UGET in May, CUET UG in May, NEST early June, IAT in June.",
               "\n".join(b))


DIAGRAMS = {"grid-jee": grid_jee, "grid-neet": grid_neet, "tree": tree(), "timeline": timeline()}

STANDALONE = """<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{title}</title>
<link rel="stylesheet" href="../../_template/ourmocks-pdf.css">
<style>body{{background:#f6f7fb;padding:2rem}} .frame{{max-width:900px;margin:auto;overflow-x:auto}} svg{{width:100%;min-width:{minw}px;display:block}}</style>
</head><body><div class="frame"><p class="eyebrow">OurMocks · PATH guide</p><h2>{title}</h2>
{svg}
</div></body></html>
"""
for name, s in DIAGRAMS.items():
    title = s.split("<title", 1)[1].split(">", 1)[1].split("</title>")[0]
    minw = s.split('viewBox="0 0 ', 1)[1].split(" ")[0]
    (DIA / f"{name}.html").write_text(STANDALONE.format(title=title, svg=s, minw=minw))

# ---------- pages ----------
LOGO = (HERE.parent.parent / "brand" / "logo.svg").read_text()
LOGO_SVG = LOGO.replace('font-family="Arial, sans-serif"', "font-family=\"'Bricolage Grotesque', sans-serif\"")
LOGO_WHITE = LOGO_SVG.replace('<text x="82" y="43" fill="#071A4D"', '<text x="82" y="43" fill="#FFFFFF"').replace(
    'stroke="#071A4D"', 'stroke="#FFFFFF"').replace("<svg ", '<svg class="logo" ', 1)
MARK = '<svg class="mark" viewBox="0 0 68 52" xmlns="http://www.w3.org/2000/svg" fill="none" aria-hidden="true"><circle cx="11" cy="44" r="6" stroke="#071A4D" stroke-width="5"/><circle cx="29" cy="35" r="9" stroke="#1F5EFF" stroke-width="6"/><circle cx="50" cy="25" r="13" stroke="#071A4D" stroke-width="7"/><path d="M45 24L51 30L65 8" stroke="#B8FF34" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>'


def foot(n):
    return f'<div class="foot">{MARK}<span>ourmocks.com</span><span>·</span><span>The 2027 Exam Map</span><span class="kw">COMMENT PATH</span><span class="pg">{n:02d}</span></div>'


D = DIAGRAMS
pages = []

pages.append(f"""
<section class="page cover">
  {LOGO_WHITE}
  <p class="eyebrow">Free guide · 2027 entrance exams</p>
  <h1>The 2027<br>Exam <em>Map</em></h1>
  <p class="sub"><b>16 lakh students registered for JEE Main 2026. The IITs had 18,826 seats.</b> Here are the real numbers, and the four other doors into science and engineering after Class 12.</p>
  <div class="doors">
    <div class="door d-cuet"><i class="knob"></i><b>CUET UG<br>2027</b><span>CENTRAL UNIVERSITIES</span></div>
    <div class="door d-iat"><i class="knob"></i><b>IAT<br>2027</b><span>7 IISERS</span></div>
    <div class="door d-nest"><i class="knob"></i><b>NEST<br>2027</b><span>NISER + CEBS</span></div>
    <div class="door d-comedk"><i class="knob"></i><b>COMEDK<br>UGET 2027</b><span>KARNATAKA B.TECH</span></div>
  </div>
  <p class="inside">Inside · the odds · the four doors · the 2027 calendar · what to do this week</p>
  <div class="cta"><span>ourmocks.com</span><span class="kw">COMMENT PATH</span></div>
</section>""")

pages.append(f"""
<section class="page">
  <p class="eyebrow">01 · The fear, in numbers</p>
  <h2>For every IIT seat, about <span class="coral">85 students</span> registered for JEE Main.</h2>
  <div class="stats">
    <div class="stat"><div class="n">16,04,854</div><div class="l">Registered · JEE Main 2026</div></div>
    <div class="stat"><div class="n">18,826</div><div class="l">IIT seats · JoSAA 2026</div></div>
    <div class="stat focal"><div class="n">1 in 85</div><div class="l">Registrants per IIT seat</div></div>
  </div>
  <div class="pair">
    <figure>{D['grid-jee']}<figcaption><b>JEE Main → IIT.</b> About 1 in every 100 registrants gets an IIT seat. (An IIT seat also needs JEE Advanced.)</figcaption></figure>
    <figure>{D['grid-neet']}<figcaption><b>NEET UG → MBBS.</b> About 22.79 lakh registered for about 1,40,664 MBBS seats: roughly 6 in 100.</figcaption></figure>
  </div>
  <div class="note fear"><b>Count every JoSAA seat</b> (IITs, NITs, IIITs and other central institutes: 67,323 in all) and it is still about 24 registrants per seat. NITs alone have 25,162.</div>
  <p class="lede" style="margin-top:6mm">This isn't a reason to drop JEE or NEET. It's a reason <b>not to bet a whole year on one exam</b>. The next page shows the other doors most students never hear about.</p>
  {foot(2)}
</section>""")

pages.append(f"""
<section class="page">
  <p class="eyebrow">02 · The path</p>
  <h2>Same Class 12. Four more doors.</h2>
  <p class="lede">Each door has its own exam, its own syllabus and its own calendar. Most of them don't clash with each other, so you can write more than one in the same year.</p>
  <figure style="margin-top:7mm">{D['tree']}<figcaption>Seat figures are from the 2026 admission cycle. CUET UG is shown with Delhi University only; many more central and state universities admit through it.</figcaption></figure>
  <div class="note"><b>How to read this:</b> none of these doors is "easy". IAT 2027 has about as many students per seat as JEE has per IIT seat. What changes is <b>how many doors you are standing in front of</b>. One exam is one chance. Three exams are three.</div>
  <p class="eyebrow" style="margin-top:6mm">Pick a door by the degree you want</p>
  <table class="pick">
    <tr><th>If you want</th><th>Doors that lead there in 2027</th></tr>
    <tr><td>B.Tech / B.E.</td><td><span class="chip crowd">JEE Main 2027</span><span class="chip c-comedk">COMEDK UGET 2027</span></td></tr>
    <tr><td>Research science (BS-MS, Int. M.Sc)</td><td><span class="chip c-iat">IAT 2027</span><span class="chip c-nest">NEST 2027</span></td></tr>
    <tr><td>B.Sc, BA, B.Com at DU, JNU, BHU</td><td><span class="chip c-cuet">CUET UG 2027</span></td></tr>
    <tr><td>MBBS</td><td><span class="chip crowd">NEET UG 2027</span></td></tr>
  </table>
  <p class="small" style="margin-top:3mm">Writing two or three of these in the same year is normal. Their syllabi overlap with Class 11–12 PCM / PCB, so most of your preparation counts for all of them.</p>
  {foot(3)}
</section>""")

pages.append(f"""
<section class="page">
  <p class="eyebrow">03 · The four doors</p>
  <h2>What each door opens, and how crowded it is.</h2>
  <div class="cards">
    <div class="card c-cuet"><span class="tag">Door 1</span><h3>CUET UG 2027</h3>
      <p class="opens">Undergraduate seats at central universities, including Delhi University, JNU and BHU.</p>
      <dl><dt>Seats</dt><dd><b>~71,600</b> at DU alone</dd>
          <dt>2026 crowd</dt><dd>15,68,867 registered</dd>
          <dt>Degrees</dt><dd>B.Sc, BA, B.Com and more</dd>
          <dt>When</dt><dd>May 2027 (expected)</dd></dl>
      <p class="honest">For B.Sc Maths at DU, CUET UG is the <b>only</b> door: JEE ranks and 12th marks don't count. Your domain subjects decide it.</p></div>
    <div class="card c-iat"><span class="tag">Door 2</span><h3>IAT 2027</h3>
      <p class="opens">The 5-year BS-MS at the 7 IISERs, where research starts in year one.</p>
      <dl><dt>Seats</dt><dd><b>2,343</b> in 7 IISERs</dd>
          <dt>2026 crowd</dt><dd>~1.86 lakh candidates</dd>
          <dt>Per seat</dt><dd>about 79</dd>
          <dt>When</dt><dd>June 2027 (expected)</dd></dl>
      <p class="honest">As competitive per seat as JEE is for the IITs. Not a backup: a different door that needs its own preparation.</p></div>
    <div class="card c-nest"><span class="tag">Door 3</span><h3>NEST 2027</h3>
      <p class="opens">The 5-year Integrated M.Sc at NISER Bhubaneswar and UM-DAE CEBS Mumbai.</p>
      <dl><dt>Seats</dt><dd><b>257</b> (NISER 200 + CEBS 57)</dd>
          <dt>Degrees</dt><dd>Int. M.Sc in sciences</dd>
          <dt>2026 exam</dt><dd>6 June 2026</dd>
          <dt>When</dt><dd>early June 2027 (expected)</dd></dl>
      <p class="honest">The smallest door on this map. Few students know it exists, which is exactly why it is worth knowing.</p></div>
    <div class="card c-comedk"><span class="tag">Door 4</span><h3>COMEDK UGET 2027</h3>
      <p class="opens">B.E. / B.Tech seats at about 150 private engineering colleges in Karnataka.</p>
      <dl><dt>Seats</dt><dd><b>~24,600</b> (2026)</dd>
          <dt>2026 crowd</dt><dd>1,06,769+ applications*</dd>
          <dt>Pattern</dt><dd>180 questions, no negative marking</dd>
          <dt>When</dt><dd>May 2027 (expected)</dd></dl>
      <p class="honest">Speed matters more than depth here: 180 questions in 180 minutes. *Count as of 16 March 2026; registration closed later.</p></div>
  </div>
  {foot(4)}
</section>""")

pages.append(f"""
<section class="page">
  <p class="eyebrow">04 · The 2027 calendar</p>
  <h2>January to June: plan all your doors at once.</h2>
  <figure>{D['timeline']}<figcaption>Only JEE Main 2027 Session 1 is notified so far (one report gives 20–28 Jan; check jeemain.nta.nic.in). The rest are expected windows from the 2026 dates. Confirm each on its official site.</figcaption></figure>
  <div class="rule"></div>
  <p class="eyebrow">05 · What to do this week</p>
  <ol class="steps">
    <li><span><b>Write down the degree you actually want</b> (B.Tech, BS-MS, Int. M.Sc, B.Sc, MBBS). Then circle every door on page 3 that leads there.</span></li>
    <li><span><b>Don't miss JEE Main 2027 Session 1.</b> Registration opened on 24 October 2026. Check the last date on jeemain.nta.nic.in today.</span></li>
    <li><span><b>Add at least one more door.</b> CUET UG 2027 if you want a central university, IAT 2027 or NEST 2027 for research science, COMEDK UGET 2027 for B.Tech in Karnataka.</span></li>
    <li><span><b>Take one full-length mock under real timing</b> for the extra door you picked. You will know in three hours what months of reading won't tell you.</span></li>
    <li><span><b>Put every window from the calendar above into your phone</b>, with a reminder one month before each registration usually opens.</span></li>
  </ol>
  {foot(5)}
</section>""")

pages.append(f"""
<section class="page">
  <p class="eyebrow">06 · Practise for the doors</p>
  <h2>Full-length mocks for the exams beyond JEE and NEET.</h2>
  <table class="series">
    <tr><th>Series</th><th>Mocks</th><th>Pattern</th><th>Price</th></tr>
    <tr><td><span class="dot" style="background:var(--cuet)"></span><b>CUET UG 2027</b></td><td class="m">16 subjects × 15 = 240</td><td class="m">50 Q · 60 min · +5 / −1</td><td class="m">₹1,499</td></tr>
    <tr><td><span class="dot" style="background:var(--iat)"></span><b>IAT 2027</b></td><td class="m">25</td><td class="m">60 Q · 180 min · +4 / −1</td><td class="m">₹1,299</td></tr>
    <tr><td><span class="dot" style="background:var(--nest)"></span><b>NEST 2027</b></td><td class="m">25</td><td class="m">80 Q · 180 min · +3 / −1</td><td class="m">₹999</td></tr>
    <tr><td><span class="dot" style="background:var(--comedk)"></span><b>COMEDK UGET 2027</b></td><td class="m">25</td><td class="m">180 Q · 180 min · +1</td><td class="m">₹1,199</td></tr>
  </table>
  <p class="small" style="margin-top:-2mm">Combos from ₹2,199. Every mock test is reviewed by subject matter experts, PhD scholars and university professors.</p>
  <div class="ctabox" style="margin-top:6mm"><div><h3>Test 1 of every series is free.</h3><p>Write it under real timing, see your score, then decide.</p></div><span class="url">ourmocks.com/test-series</span></div>
  <div class="rule"></div>
  <p class="eyebrow" style="color:var(--ink3)">Sources · checked 6 Dec 2026</p>
  <ol class="sources">
    <li>JEE Main 2026: 16,04,854 unique registrations. NTA data, Careers360 (engineering.careers360.com/articles/highest-ever-registration-year-in-jee-mains-2026).</li>
    <li>JoSAA 2026 seat matrix: 18,826 IIT, 25,162 NIT, 67,323 total. Careers360 (engineering.careers360.com/articles/josaa-2026-seat-matrix-4470-new-seats-added-iits-nits-iiits-gftis).</li>
    <li>NEET UG 2026: about 22.79 lakh registered. Careers360 News, "NEET UG 2026 concludes; NTA holds exam in 566 cities for 22.79 lakh candidates".</li>
    <li>MBBS 2026-27: 1,40,664 seats in 839 colleges, NMC matrix. Medical Dialogues (medicaldialogues.in, 140664 MBBS seats).</li>
    <li>IAT 2026: over 1.86 lakh candidates, 2,343 BS-MS seats, held 7 June 2026. Careers360 News; Orissa Post (PTI).</li>
    <li>NEST 2026: 257 seats (NISER 200, CEBS 57); exam 6 June 2026. Collegedunia (collegedunia.com/exams/nest); Careers360.</li>
    <li>Delhi University 2026-27: more than 71,000 UG seats via CUET UG. The Pioneer (dailypioneer.com).</li>
    <li>CUET UG 2026: 15,68,867 registered. NTA result statistics via PW (pw.live/cuet/exams/cuet-2026-result-statistics).</li>
    <li>COMEDK UGET 2026: 1,06,769 applications as of 16 Mar 2026 (Deccan Herald); 24,644 engineering seats in revised matrix (Careers360 News); exam 9 May 2026.</li>
    <li>JEE Main 2027 Session 1: notified 24 Oct 2026, 22–30 Jan 2027 (Careers360 News; one report says 20–28 Jan). CUET UG 2027 expected May 2027 (Careers360).</li>
  </ol>
  <p class="disclaimer">OurMocks is an independent mock-test platform. Not affiliated with NTA, the IISERs, NISER, UM-DAE CEBS or COMEDK. Figures are rounded where marked "about" or "~". Exam dates change: always confirm on the official website. Questions or corrections: ourmocks@gmail.com.</p>
  {foot(6)}
</section>""")

HTML = f"""<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8">
<title>The 2027 Exam Map · OurMocks</title>
<link rel="stylesheet" href="../_template/ourmocks-pdf.css">
</head><body>
{''.join(pages)}
</body></html>
"""
(HERE / "index.html").write_text(HTML)
print("built index.html +", ", ".join(f"diagrams/{k}.html" for k in DIAGRAMS))
