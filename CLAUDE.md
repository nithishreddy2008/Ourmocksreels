# OurMocks marketing: operating instructions

Instructions for anyone (person or agent) making OurMocks reels, carousels and lead-magnet PDFs in this repo. Updated 6 Dec 2026.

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
1. **One comment keyword per reel.** The reel ends on "Comment WORD" (spoken and on screen), and the caption's first line repeats it. The keyword maps to exactly one PDF or link (table below). No reel ships without its PDF/link ready.
2. **Hook = fear, then path.** Open on a real, sourced fear (students vs seats, marks lost, a year lost), then show the path in the same reel. Never fear without the path. Never call an exam "easy": IAT and NEST are as competitive per seat as JEE; the path is *more doors*, not easier doors.
3. **Exam names always carry the year**: CUET UG 2027, IAT 2027, NEST 2027, COMEDK UGET 2027, JEE Main 2027.
4. **Every number has a source** (official notice or a named news report) noted in the reel's README. If sources disagree, use the conservative figure and say "about".
5. **Professional styles only.** Approved: Isometric People Scene (skits, numbers), Tablet Sketch / Marker on Paper / Whiteboard (handwritten, for concept and PYQ reels), Silkscreen Travel Poster (campus), Swiss Motion, Dark Tech Keynote (product). Rejected: 16-bit Pixel RPG. Show 2–4 still frames for approval before a full render of any new style.
6. Hooks: score with `skills/ig-reel/hookscore.py` (aim 80+) and check the swipe file `instagram/swipe.md`; time with `beats.py` (21–34 s target).
7. Instagram safe zone: key text between y 230 and 1440 px, right 230 px clear. Burned-in subtitles. At most 5 hashtags.
8. Checks before delivery: Whisper on every voice line and on the final mix, `readcheck` 0 failures, no black frames, −14 LUFS, earshot listen.
9. Allowed claims: "reviewed by subject matter experts, PhD scholars and university professors"; CUET UG 2027: 16 subjects × 15 full tests = 240 (final per the user, 6 Dec 2026; the site will be updated to match), Maths mocks finished; IAT, NEST, COMEDK: 25 each as on ourmocks.com. No invented ranks, results, testimonials or student counts.

## Keyword → PDF / link map
| Keyword | Sends | Used by | Status |
|---|---|---|---|
| IAT | IAT 2027 PYQ analysis guide (PDF) | Reel 3, Fri reel 7 | v1 made by the user; Claude rebuilds it in the new template |
| MATHS | CUET UG 2027 Maths PYQ guide (PDF) | Reel 4 (The Only Door), Wed PYQ reel | to build |
| PATH | 2027 exam map: JEE/NEET numbers and the 4 other doors (PDF) | Reel 5 (fear reel) | to build: **first PDF, sample needs approval** |
| NEST | NEST 2027 guide (PDF) | Sat carousel | to build |
| COMEDK | COMEDK UGET 2027 guide (PDF) | future reel | to build |
| TEST | Link: ourmocks.com/test-series (Free Test 1) | proof reels | link only |

## PDFs
Spec, template and brand rules: `pdfs/README.md`. Diagrams in PDFs use the `diagram-design` skill with the OurMocks profile (`.diagram-design` holds `profile: ourmocks`; the profile is `brand/diagram-design-profile-ourmocks.md`, installed at `~/.diagram-design/profiles/ourmocks.md`). **The first PDF in the new template goes to the user as a sample for approval before any other PDF is made.**

## Folders
- `reels/reel-NN-*/`: one folder per reel, with `README.md` (beats, checks, sources), `caption.txt`, `build.sh`.
- `pdfs/`: PDF source (HTML) and exported PDFs.
- `brand/`: brand brief, logo, diagram profile.
- `instagram/`: voice, swipe file, week plan, post log (copies of `~/.claude/instagram/`).
- `skills/`: copies of the Claude Code skills used (each keeps its own licence).
