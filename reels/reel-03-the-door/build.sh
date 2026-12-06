#!/bin/sh
# Rebuild "The Door" (OurMocks reel 3) from scratch: sh build.sh
# Needs: the Lemo-Opuscar library (LIB), ffmpeg on PATH, a Chrome for rendering (PLAYWRIGHT_CHROME on macOS 12).
set -e
LIB=${LIB:-/Users/apple/lemo-opuscar}; export LIB
HERE=$(cd "$(dirname "$0")" && pwd)
export PATH="$HOME/.local/bin:$PATH"
[ -n "$PLAYWRIGHT_CHROME" ] || [ ! -x "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" ] || export PLAYWRIGHT_CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
PY="$LIB/.venv/bin/python"
cd "$LIB"
$PY core/tts/tts_zh.py "$HERE/voice/lines.json" "$HERE/voice"                         # 1. edge-tts voices (Indian English)
$PY core/tts/asr_check.py "$HERE/voice/lines.json" "$HERE/voice" --model small          # 2. every line transcribes back
$PY "$HERE/voice.py"                                                                     # 3. per-character processing + lip sync
node core/render/events.mjs "$HERE" --size 1080x1920                                     # 4. timeline → events.json
$PY "$HERE/music/score.py"                                                               # 5. original score
$PY "$HERE/mix.py"                                                                       # 6. foley + voices + ducked score + ambience
node core/render/video.mjs "$HERE" --fps 24 --workers 3 --size 1080x1920 --out "$HERE/out/video.mp4"   # 7. picture
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/mix.wav" "$HERE/reel-03.mp4" 24      # 8. mux + −14 LUFS
