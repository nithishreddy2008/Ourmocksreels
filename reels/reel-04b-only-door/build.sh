#!/bin/sh
# One command: The Only Door (OurMocks reel 4). Needs ~/lemo-opuscar (with .venv, sample packs), ffmpeg in ~/.local/bin, Google Chrome.
set -e
LIB=${LIB:-$HOME/lemo-opuscar}
HERE=$(cd "$(dirname "$0")" && pwd)
export PATH="$HOME/.local/bin:$PATH"
export PLAYWRIGHT_CHROME="${PLAYWRIGHT_CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
PY="$LIB/.venv/bin/python"
[ -f "$HERE/fonts/Newsreader-VF.ttf" ] || curl -sfL -o "$HERE/fonts/Newsreader-VF.ttf" "https://github.com/google/fonts/raw/main/ofl/newsreader/Newsreader%5Bopsz,wght%5D.ttf"
cd "$LIB"
"$PY" core/tts/tts_zh.py "$HERE/voice/lines.json" "$HERE/voice"                       # 1. voices (edge-tts, online)
"$PY" core/tts/asr_check.py "$HERE/voice/lines.json" "$HERE/voice" --model small       # 2. speech check
(cd "$HERE" && "$PY" voice.py)                                                          # 3. voice EQ → voices/
node core/render/events.mjs "$HERE"                                                     # 4. sound cues from the picture
"$PY" "$HERE/audio.py" "$HERE"                                                          # 5. score + foley + voice → mix.wav
node core/render/video.mjs "$HERE" --fps 30 --workers 3 --size 1080x1920 --out "$HERE/out/video.mp4"   # 6. picture
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/mix.wav" "$HERE/reel-04.mp4" 30 0    # 7. master (−14 LUFS)
node core/render/readcheck.mjs "$HERE" --size 1080x1920 > "$HERE/out/readcheck.txt" || { tail -20 "$HERE/out/readcheck.txt"; exit 1; }
node core/render/still.mjs "$HERE" 0.6 --size 1080x1920 --q nosub=1 --out "$HERE/out" --prefix poster_ >/dev/null && cp "$HERE/out/poster_0.6.jpg" "$HERE/poster.jpg"
echo "done: $HERE/reel-04.mp4"
