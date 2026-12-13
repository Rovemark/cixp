#!/bin/bash
# Requires Google Chrome and ImageMagick 7.
set -euo pipefail
cd "$(dirname "$0")/../.."
chrome="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
mkdir -p brand/.chrome-tmp
work=$(mktemp -d "$PWD/brand/.chrome-tmp/render.XXXXXX")
trap 'rm -rf "$work"; rmdir brand/.chrome-tmp 2>/dev/null || true' EXIT
render() {
  local name=$1 w=$2 h=$3 ext=$4
  "$chrome" --headless=new --disable-background-networking --no-first-run --disable-sync \
    --force-device-scale-factor=2 --user-data-dir="$work/profile" --window-size="$w,$h" \
    --virtual-time-budget=1500 --screenshot="$work/$name.png" "file://$PWD/brand/readme-src/$name.html"
  test "$(magick identify -format '%wx%h' "$work/$name.png")" = "$((2*w))x$((2*h))"
  if [[ $ext == jpg ]]; then
    magick "$work/$name.png" -strip -quality 82 "$work/$name.jpg"
    test "$(wc -c < "$work/$name.jpg")" -lt "$5"
  fi
  cp "$work/$name.$ext" "assets/$name.$ext"
}
for lang in en pt; do
  render "banner-$lang" 1200 500 jpg 300000
  render "lifecycle-$lang" 1200 550 png
done
render cache-results-en 1200 556 png
render social-preview 640 320 jpg 250000
