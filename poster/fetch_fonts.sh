#!/bin/sh
# Re-download the fonts used by build_poster.py (Reem Kufi + Cairo) from Google Fonts.
mkdir -p fonts && cd fonts
for f in "Reem+Kufi:wght@600" "Cairo:wght@200..900"; do
  curl -s -A "Mozilla/5.0 Chrome/120" "https://fonts.googleapis.com/css2?family=$f" | grep -o 'https://[^)]*' | while read u; do curl -s -O "$u"; done
done
