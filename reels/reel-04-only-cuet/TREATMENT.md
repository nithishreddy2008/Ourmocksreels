# Reel 4 · "Only CUET?" — treatment

**Style:** 16-bit Pixel RPG (Lemo-Opuscar). **Format:** 180×320 native pixels ×6 = 1080×1920, 24 fps, ~33 s, Indian English.
**Exam:** CUET UG (Maths). **Ask:** comment **MATHS** → CUET Maths PYQ analysis (due 28 Nov). **Slot:** Mon 30 Nov, "Conversation / relatable POV".
**Evidence:** `~/.claude/instagram/swipe.md`: relatable judgment/POV shorts ran 4–16× their channel median; tips ran 0.2–0.4×.
**Hook:** #16 The Verbatim Question, "\"Only CUET? Not JEE?\" You hear it at every function." scored 100 (hookscore.py).

## 1. Three structures considered
1. **Overworld tour of the function hall**: Meera walks past relatives, each one a dialog. *Rejected:* walking is slow, and a relatable POV needs conflict within 2 s.
2. **Shop and inventory**: Meera buys her prep items. *Rejected:* that's an ad, not a POV.
3. **Turn-based duel (chosen).** The "Relatives Council" (Sharma Aunty, Mamaji, cousin Rohan) attacks with judgments; Meera answers each with a move. Rule of three, each faster, then LEVEL UP. *Why:* the game's own systems (HP, menus, items, level up) turn the most relatable moment for a CUET student into a win, and "a battle already in progress" is a frame-1 hook.

## 2. Logline and arc
At a family function, three relatives gang up on a CUET Maths aspirant. She wins the battle with facts.
- **Setup:** encounter swirl; HP already low (the battle is in progress); Aunty's "Only CUET? Not JEE?"
- **Turn:** Meera opens the menu instead of fleeing (the cursor hovers on RUN, hesitates, moves to FIGHT).
- **Ending:** relatives KO-blink away, LEVEL UP fanfare, then the loop line "Only CUET? Yes. Only CUET."

## 3. Benchmark
- **Learn from:** mid-90s console RPG battle grammar (enemy row, party, command window, damage numbers, item-get fanfare), and Indian "relatives at a function" meme timing (setup, judgment, deadpan reply).
- **Don't take:** any game's UI frames, fonts, sprites, sounds or melodies. All original: our own window skin, pixel font, sprites and chip score.

## 4. Cast (sprites ~28–34 px, 32×32 portraits)
| | Design | Voice |
|---|---|---|
| **Meera** (party) | maroon hoodie, **high ponytail** (silhouette mark, carried over from reel 3), back/3-4 view | `en-IN-NeerjaExpressiveNeural` (same as reel 3) |
| **Sharma Aunty** | magenta saree, big bun, gold bangles; attack: "JUDGE" | `hi-IN-SwaraNeural` speaking English, hook line only |
| **Mamaji** | white kurta, round belly, moustache, plate of biryani | text blips (low pitch) |
| **Rohan** (cousin) | cap backwards, phone in hand | text blips (high pitch) |

## 5. Palette plan
- Master palette of ~32 indexed colours. The function hall is warm: marigold orange, string-light yellow, deep maroon walls, dithered.
- **Protected colour = OurMocks blue (#1F5FFF)**: used only for Meera's moves (skill flashes, item glow, LEVEL UP), matching reel 3's door.
- Enemy hits flash the enemy palette white for 2 frames; KO = 12 fps blink then vanish.

## 6. Beat sheet (VO from script.txt)
| t | Picture | VO / text |
|---|---|---|
| 0–1.6 | Encounter swirl resolves into a battle **already in progress**; Aunty hops forward | AUNTY: "Only CUET? Not JEE?" · top window: SHARMA AUNTY used JUDGE! · title card **ONLY CUET?** |
| 1.6–3.8 | Meera HP 72→41, shake; cursor bobs on RUN… stops… | MEERA: "You hear it at every function." |
| 3.8–5.6 | Cursor slides to FIGHT, select blip | "So let's fight back. Properly." |
| 5.6–12 | Aunty attack #1: "CUET IS JUST ENGLISH + GT" (damage 18) → Meera SKILL: **DOMAIN SUBJECTS** → blue flash, "CRITICAL!" Aunty KO | "Aunty says CUET is just English and GT…" / "Wrong. Maths is a full CUET subject." |
| 12–17 | Mamaji: "WHERE WILL YOU EVEN PRACTISE?" → ITEM: item-get fanfare **15 MATHS MOCKS** (15 blue scrolls) → Mamaji KO | "Mamaji asks…" / "Fifteen full Maths mocks." |
| 17–22.5 | Rohan: "WHO EVEN CHECKS THOSE?" → SKILL: **PROF REVIEW** (stamp VALIDATED) → Rohan KO | "Rohan asks who checks them…" / "University professors and PhD scholars check every test before it goes up." |
| 22.5–26.5 | VICTORY: LEVEL UP fanfare, stats: CONFIDENCE +20, MATHS +15 | "Comment MATHS. We'll send you the CUET Maths PYQ analysis." · card **COMMENT MATHS** |
| 26.5–29 | Aunty pops back in (palette flash): "ONLY CUET?" Meera, menu closed | "Only CUET? Yes. Only CUET." |
| 29–33 | Save screen as end card: SAVE FILE 1 · MEERA · CUET UG 2027 · ourmocks.com · COMMENT MATHS | — |

## 7. Sound
Chip score (pulse 12.5/25/50 %, triangle bass, LFSR drums, echo), original, in a battle mood at 150 BPM. The music drops out for the cursor hesitation on RUN; the victory fanfare comes in on LEVEL UP; the save chime plays on the end card. Foley: encounter swirl, cursor/select blips, text blips per speaker, hits, crit, KO blink, item jingle, stamp. Music ducks ~7 dB under the VO; master at −14 LUFS.

## 8. Type and safe zone
The dialog box is the subtitle (bottom, native y ≈ 196–236, i.e. screen 1176–1416, above Instagram's caption). The top system window sits at native y ≥ 40 (screen ≥ 240). Text-critical windows stay off the right 38 native px (Instagram's action rail).
