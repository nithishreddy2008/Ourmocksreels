# OurMocks lead-magnet PDFs: spec

Every reel ends with "Comment WORD". The DM sends one of these PDFs. Claude builds them; the user approves. **Template approved 7 Dec 2026 (`path/`, The 2027 Exam Map).** Build every new PDF from it: copy `path/build.py`, keep `_template/ourmocks-pdf.css`.

## Files
```
pdfs/
  _template/          shared HTML/CSS template (cover, page, table, callout, sources)
  <keyword>/          one folder per PDF, e.g. path/, maths/, iat/, nest/, comedk/
    index.html        source
    diagrams/         diagram-design HTML/SVG for this PDF
    OurMocks_<Name>_2027.pdf   exported file sent in DMs
    SOURCES.md        every number with its source and date checked (repo only, not in the PDF)
    export.sh         HTML -> PDF with headless Chrome
    glance/           reel assets from ../_template/glance.mjs (page-N.png, fan.png, fan-1..3.png)
```

## Page and layout
- A4 portrait, 12 mm outer margin, 12-column grid. Exported from HTML with headless Chrome (`diagram-design/scripts/export_pdf.py` or Playwright), fonts embedded.
- Phone first: students open it on a phone. Body text 11.5 pt or more, at most about 70 characters a line, one idea per page section.
- 4–8 pages. Under 3 MB.

## Page plan
1. **Cover** (navy `#071A4D` background): logo (white "Our"), exam name with the year in Newsreader, one-line promise, exam colour band, "Free guide · Comment KEYWORD".
2. **The fear in one number**, with a source (coral only for that number).
3. **The path**: the main diagram (diagram-design).
4. **The content pages**: PYQ breakdowns, chapter weightage, patterns, timelines; tables in DM Mono with mist `#E9EDF7` stripes.
5. **What to do this week**: a 3–5 step checklist.
6. **Practise** (last page): the matching OurMocks series, pattern, launch price (regular price struck through), bundles, "Test 1 is free" box with ourmocks.com/test-series, then the short disclaimer ("Not affiliated with NTA, the IISERs, NISER, UM-DAE CEBS or COMEDK", 2026-cycle figures, confirm dates officially, ourmocks@gmail.com). Counts per `../brand/BRAND.md`; **prices read from ourmocks.com/test-series on the day of export.**

**No sources page and no source list in the PDF** (user, 7 Dec 2026). Every number still needs a source: put it in the folder's `SOURCES.md`, which stays in the repo and is never exported.

Footer on every page: logo mark, "ourmocks.com", page number, keyword.

## Brand
Colours, exam colours, fonts and logo: `../brand/BRAND.md`. Newsreader for headings and big numbers, Bricolage Grotesque for body, DM Mono for figures and sources. Lime only on navy. One exam colour per PDF (the PATH map may use all four, one per door).

## Diagrams
- Built with the `diagram-design` skill using the OurMocks profile (`../.diagram-design` → `profile: ourmocks`; copy in `../brand/diagram-design-profile-ourmocks.md`).
- Types that fit: Sankey or funnel (students → seats), timeline (2027 exam calendar), quadrant (exam difficulty vs seats), tree (which exam for which degree), bar/dumbbell (seats per exam), steps (application process).
- Rules: at most 2 blue accent elements, at most 9 nodes, every label readable at phone size, run `self_check.py` and `verify_geometry.py` before export.

## Content rules
- Real numbers only, each in `SOURCES.md`. Conservative figure plus "about" if sources disagree.
- PYQ content uses actual past questions, quoted with year and shift. No invented questions presented as PYQs.
- No "easy exam", no rank or selection guarantees, no testimonials we don't have.
- Year on every exam name.

## Glance assets for reels
Every reel shows its PDF (rules in `../CLAUDE.md`, "Reel workflow"). After each export run:
```
node pdfs/_template/glance.mjs pdfs/<keyword> 1 <best inside page> <second page>
```
Middle-of-reel glance uses one `page-N.png`; the end CTA uses `fan-1/2/3.png` then `fan.png` under "Comment WORD".

## Queue
| # | Keyword | PDF | Status |
|---|---|---|---|
| 1 | PATH | 2027 exam map: JEE/NEET numbers and the other doors | **approved 7 Dec 2026** · glance ready |
| 2 | MATHS | CUET UG 2027 Maths PYQ guide | after approval |
| 3 | IAT | IAT 2027 PYQ guide (rebuild of the user's v1) | after approval |
| 4 | NEST | NEST 2027 guide | after approval |
| 5 | COMEDK | COMEDK UGET 2027 guide | after approval |
