#!/bin/sh
# Export index.html to the PDF sent in DMs, plus PNG previews of each page.
set -e
cd "$(dirname "$0")"
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
OUT="OurMocks_2027_Exam_Map.pdf"
"$CHROME" --headless=new --disable-gpu --no-pdf-header-footer --allow-file-access-from-files \
  --print-to-pdf="$PWD/$OUT" "file://$PWD/index.html" 2>/dev/null
ls -la "$OUT"
