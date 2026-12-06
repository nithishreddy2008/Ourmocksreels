# Reel 3 · The Door (IISER IAT, dinner-table skit)

`reel-03.mp4`: 50 s, 1080×1920, 24 fps, −14.0 LUFS (true peak −1.6 dBTP). `poster.jpg` is the suggested cover ("JEE OR NOTHING?"). `caption.txt` is ready to paste. Subtitles are burned in; `subtitles_en.srt` is a copy for accessibility uploads.

Style: Sci-Fi Sitcom Toon (Lemo-Opuscar). Treatment and shot list: `TREATMENT.md`.

| Time | Scene |
|---|---|
| 0–4.4 s | **Hook.** "JEE OR NOTHING?" on screen. Papa freezes mid-bite: "Beta… if JEE doesn't work out… then what?" |
| 4.4–14 s | Meera, still eating: "Then IISER, Papa." / "IISER? Without JEE?" / "Different exam. I. A. T." She knocks on the wall twice. |
| 13.6–20 s | The wall opens into a glowing **OurMocks-blue door**. "Since when do we have that?" "Since you never asked." Rush zoom through the door. |
| 20–28 s | **The IISER lab** (same framing, new palette): "Seven IISERs." "Five-year BS-MS." "A lab from the first year." Seven arches pop in; a microbe squeaks at Papa's pipette. |
| 28–37 s | Papa, quietly: "…Where do you even practise for this?" Meera to camera: "Comment IAT. OurMocks will send you the guide." |
| 37–44.4 s | Back home: "And if IAT doesn't work out?" One second of dead air. "Then… three more doors." NEST · CUET UG · COMEDK doors light up. |
| 44.4–50 s | **End card:** logo, "Comment IAT for the free IAT PYQ guide", "Beyond JEE & NEET", ourmocks.com. |

## Before posting
- ManyChat keyword **IAT** → `IAT_PYQ_Analysis_Student_Guide.pdf` (already made).
- Alt text: "Cartoon skit: a dad asks his daughter what happens if JEE doesn't work out; she opens a door to an IISER lab and explains the IISER IAT entrance exam."
- Post 7:45 pm IST, Trial Reels on.

## Checks run
- Voice: all 13 lines pass Whisper (small) speech-to-text; Whisper on the final mix hears every line. "IISER" is spoken "eye-ser" (Whisper writes "Iser/Isa").
- Readability: every subtitle and on-screen text passes `readcheck` (0 failures).
- earshot: −14.0 LUFS, the 1.0 s dead air at 40.35 s measures silent, door hit and cue sections land where `story.js` puts them.
- No black frames; no third-party logos.

## Rebuild
```bash
sh build.sh      # voices → check → lip sync → events → score → mix → render → mux
```
Needs the Lemo-Opuscar library at `~/lemo-opuscar`, ffmpeg in `~/.local/bin`, and Google Chrome (this Mac's macOS 12 can't run Playwright's own browser).
