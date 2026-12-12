#!/usr/bin/env bash
# Package Blender's 13 real poses. The mobile page does not download the desktop sheet.
set -eu
frames=${1:?path to rendered frames}; dest=${2:?asset output path}
scratch=$(mktemp -d)
trap 'rm -r "$scratch"' EXIT
mkdir -p "$dest"
for label in phone large; do
  if [ "$label" = phone ]; then size=432x228; else size=832x440; fi
  for i in $(seq 0 12); do
    frame=$(printf "%02d" "$i")
    magick "$frames/patch-$frame.png" -resize "$size!" -depth 8 "$scratch/p-$frame.png"
  done
  for pose in open seated; do
    id=00; if [ "$pose" = seated ]; then id=12; fi
    cwebp -quiet -m 6 -q 86 -alpha_q 96 "$scratch/p-$id.png" -o "$dest/$pose-$label.webp"
  done
  magick montage "$scratch"/p-*.png -tile 4x4 -geometry "+0+0" -background none "$scratch/atlas.png"
  cwebp -quiet -m 6 -q 82 -alpha_q 94 "$scratch/atlas.png" -o "$dest/poses-$label.webp"
done
