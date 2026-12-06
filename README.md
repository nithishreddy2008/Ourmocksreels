# OurMocks marketing

Instagram reels, promos and lead-magnet PDFs for OurMocks (ourmocks.com): mock tests for CUET UG 2027, IISER IAT 2027, NEST 2027 and COMEDK UGET 2027. Every reel is kept with the source to rebuild it.

**Start here:** `CLAUDE.md` holds the operating rules: who makes what, the reel rules, the comment keyword → PDF map and the PDF approval rule.

| Folder | What's in it |
|---|---|
| `CLAUDE.md` | Operating instructions (v3, 6 Dec 2026) |
| `brand/` | `BRAND.md` brand brief (products, voice, colours, fonts), `logo.svg`, diagram-design brand profile |
| `pdfs/` | Lead-magnet PDFs, one per comment keyword; `pdfs/README.md` is the spec |
| `reels/OURMOCKS_REEL_STRATEGY.md` | Strategy (v1) with the v3 operating rules on top |
| `reels/WEEKLY_PLAN.md` | Weekly rhythm (v3) and the keyword / reel / PDF status table |
| `reels/reel-01-brand-intro/` | Reel 1: vision, mission, four exams (31 s), Remotion |
| `reels/reel-02-the-edge/` | Reel 2: subject series and professor review (30 s), Remotion |
| `reels/reel-03-the-door/` | Reel 3: The Door, dinner-table skit, IAT 2027 · keyword **IAT** |
| `reels/reel-04-only-cuet/` | Reel 4 first cut (Pixel RPG style), rejected, kept for reference |
| `reels/reel-04b-only-door/` | Reel 4: The Only Door, Isometric People Scene, CUET UG 2027 · keyword **MATHS** |
| `promos/` | OurMocks launch promo, PC Practo CLAT reel |
| `instagram/` | Voice profile, swipe file (276 shorts), live week plan, post log |
| `skills/` | Claude Code skills used: brag, brag-slim, earshot, real-sound, lemo-opuscar, ig-*, diagram-design (each keeps its licence) |
| `.diagram-design` | Sets the diagram-design profile to `ourmocks` for this repo |

## Rebuild a reel
- **Remotion reels (1–2):** `cd reels/reel-02-the-edge/video && npm install && npm run audio && npm run render`.
- **Lemo-Opuscar reels (3, 4b):** each folder has `build.sh`. It needs the Lemo-Opuscar library (`~/lemo-opuscar`) with its core tools installed, ffmpeg and edge-tts. Renders are always 1080×1920.

Campus photos are from Wikimedia Commons; see each reel's credits. `node_modules` and render caches are not committed.
