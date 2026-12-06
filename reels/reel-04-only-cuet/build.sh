#!/bin/sh
# Rebuild "Only CUET?" (OurMocks reel 4) from scratch: sh build.sh
set -e
LIB=${LIB:-/Users/apple/lemo-opuscar}; export LIB
HERE=$(cd "$(dirname "$0")" && pwd)
export PATH="$HOME/.local/bin:$PATH"
[ -n "$PLAYWRIGHT_CHROME" ] || [ ! -x "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" ] || export PLAYWRIGHT_CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
PY="$LIB/.venv/bin/python"
cd "$LIB"
$PY core/tts/tts_zh.py "$HERE/voice/lines.json" "$HERE/voice"                      # 1. edge-tts voices
$PY core/tts/asr_check.py "$HERE/voice/lines.json" "$HERE/voice" --model small       # 2. speech-to-text check
$PY "$HERE/voice.py"                                                                  # 3. voice processing
node core/render/events.mjs "$HERE" --size 1080x1920                                  # 4. timeline → events.json
$PY "$HERE/music/score.py"                                                            # 5. chiptune score
$PY "$HERE/mix.py"                                                                    # 6. foley + voices + score
node core/render/video.mjs "$HERE" --fps 24 --workers 3 --size 1080x1920 --out "$HERE/out/video.mp4"   # 7. picture
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/mix.wav" "$HERE/reel-04.mp4" 24   # 8. mux at −14 LUFS
