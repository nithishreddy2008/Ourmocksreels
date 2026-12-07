# OurMocks marketing: operating instructions

Instructions for anyone (person or agent) making OurMocks reels, carousels and lead-magnet PDFs in this repo. Updated 7 Dec 2026.

## Source of truth
- **ourmocks.com** is the brand's own record: aim, exams, test counts, prices, review process, guides. Read it before planning new content, and re-check any number taken from it before it goes into a reel, caption or PDF. Brand brief: `brand/BRAND.md`.
- Positioning: "Full-length mock tests for the exams beyond JEE and NEET." Exams: CUET UG 2027, IISER IAT 2027, NEST 2027 (NISER + UM-DAE CEBS), COMEDK UGET 2027.
- The site states it is not affiliated with NTA, the IISERs, NISER, UM-DAE CEBS or COMEDK. Never use their logos or imply endorsement.

## Who does what
| Task | Owner |
|---|---|
| Reels (script, hook, design, voice, music, render, caption) | Claude |
| Lead-magnet PDFs for every comment keyword | Claude (since 6 Dec 2026; earlier PDFs were made by the user) |
| Posting, Instagram insights, ManyChat setup, approvals | User |
| Final approval of each new style, and of the first PDF template | User |

## Rules for every reel
1. **Every reel runs the comment strategy.** One keyword per reel; it maps to exactly one PDF or link (table below). The reel says "Comment WORD" (spoken and on screen), the caption's first line repeats it, and **the reel shows a glance of that PDF** (see "Reel workflow" below). No reel ships without its PDF/link built and its glance in the cut.
2. **Hook = fear, then path.** Open on a real, sourced fear (students vs seats, marks lost, a year lost), then show the path in the same reel. Never fear without the path. Never call an exam "easy": IAT and NEST are as competitive per seat as JEE; the path is *more doors*, not easier doors.
3. **Exam names always carry the year**: CUET UG 2027, IAT 2027, NEST 2027, COMEDK UGET 2027, JEE Main 2027.
4. **Every number has a source** (official notice or a named news report) noted in the reel's README. If sources disagree, use the conservative figure and say "about".
5. **Professional styles only.** Approved: Isometric People Scene (skits, numbers), Tablet Sketch / Marker on Paper / Whiteboard (handwritten, for concept and PYQ reels), Silkscreen Travel Poster (campus), Swiss Motion, Dark Tech Keynote (product). Rejected: 16-bit Pixel RPG. Show 2–4 still frames for approval before a full render of any new style.
6. Hooks: score with `skills/ig-reel/hookscore.py` (aim 80+) and check the swipe file `instagram/swipe.md`; time with `beats.py` (21–34 s target).
7. Instagram safe zone: key text between y 230 and 1440 px, right 230 px clear. Burned-in subtitles. At most 5 hashtags.
8. Checks before delivery: Whisper on every voice line and on the final mix, `readcheck` 0 failures, no black frames, −14 LUFS, earshot listen.
9. Prices: read ourmocks.com/test-series before using any price; as of 7 Dec 2026 they are in `brand/BRAND.md`.
10. Allowed claims: "reviewed by subject matter experts, PhD scholars and university professors"; CUET UG 2027: 16 subjects × 15 full tests = 240 (final per the user, 6 Dec 2026; the site will be updated to match), Maths mocks finished; IAT, NEST, COMEDK: 25 each as on ourmocks.com. No invented ranks, results, testimonials or student counts.

## Reel workflow (comment strategy, from 7 Dec 2026)
1. **Pick the keyword and its PDF** from the map below. If the PDF doesn't exist yet, build it first (`pdfs/README.md`). The PDF comes before the reel.
2. **Make the glance assets:** `node pdfs/_template/glance.mjs pdfs/<keyword> <front> <back1> <back2>` writes `pdfs/<keyword>/glance/`: `page-N.png` (each page, 1240 px wide), `fan.png` (1080×1350 transparent: the cover with two pages fanned behind it) and `fan-1..3.png` (the fan built up one page at a time). Pick the two inside pages with the most visual pull (a diagram, a big number), not the sources or prices page.
3. **Script two glance beats into the reel:**
   - **Middle glance (about 45–65% through, 2–3 s):** when the reel states its main fact, cut to the page of the PDF that holds it (`page-N.png`, slow push-in, key number highlighted). Spoken line in the form "It's all in this free guide" / "We put this in a PDF". This is the curiosity hook: the viewer sees the answer exists and is one comment away.
   - **End glance (last 3–4 s, the CTA):** `fan-1 → fan-2 → fan-3` builds the stack, then "Comment WORD" in large type above it, with "Free PDF in your DMs" under it. Spoken: "Comment WORD and we'll send it to you."
   - Glance pages are a tease: readable headline and diagram, not every line. Keep them inside the safe zone (y 230–1440, right 230 px clear).
4. **Caption:** first line "Comment WORD and we'll DM you <the PDF name>". Lint with `/ig-caption`.
5. **DM:** the user sets the ManyChat (or manual) reply to send the exported PDF from `pdfs/<keyword>/`.
6. **Log** the reel, keyword and PDF in `instagram/log.md` and the status table in `reels/WEEKLY_PLAN.md`.

## Keyword → PDF / link map
| Keyword | Sends | Used by | Status |
|---|---|---|---|
| IAT | IAT 2027 PYQ analysis guide (PDF) | Reel 3, Fri reel 7 | v1 made by the user; Claude rebuilds it in the new template |
| MATHS | CUET UG 2027 Maths PYQ guide (PDF) | Reel 4 (The Only Door), Wed PYQ reel | to build |
| PATH | The 2027 Exam Map (PDF, `pdfs/path/`) | Reel 5 (fear reel) | **built and approved 7 Dec 2026; this is the template** |
| NEST | NEST 2027 guide (PDF) | Sat carousel | to build |
| COMEDK | COMEDK UGET 2027 guide (PDF) | future reel | to build |
| TEST | Link: ourmocks.com/test-series (Free Test 1) | proof reels | link only (glance = screen recording of the test screen instead of a PDF) |

## PDFs
Spec, template and brand rules: `pdfs/README.md`. Diagrams in PDFs use the `diagram-design` skill with the OurMocks profile (`.diagram-design` holds `profile: ourmocks`; the profile is `brand/diagram-design-profile-ourmocks.md`, installed at `~/.diagram-design/profiles/ourmocks.md`). The PATH guide was approved on 7 Dec 2026 and is the template for every other PDF. Rules from that approval: **no sources page or source list inside the PDF** (keep every source in the folder's `SOURCES.md` only); **prices come from ourmocks.com/test-series on the day of export**.

## Folders
- `reels/reel-NN-*/`: one folder per reel, with `README.md` (beats, checks, sources), `caption.txt`, `build.sh`.
- `pdfs/`: PDF source (HTML) and exported PDFs.
- `brand/`: brand brief, logo, diagram profile.
- `instagram/`: voice, swipe file, week plan, post log (copies of `~/.claude/instagram/`).
- `skills/`: copies of the Claude Code skills used (each keeps its own licence).
