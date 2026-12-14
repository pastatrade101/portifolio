#!/bin/zsh
# Turns raw-shots/<name>.png captures (tools/shoot-live.mjs, 1440 wide at 2x) into the site's JPGs in
# site/media/shots, at the sizes build.mjs declares (see the note above shot() in build.mjs):
#   <name>.jpg 1600x1000 (a 16:10 frame), <name>-tall.jpg 1600x2000, <name>-hero.jpg 1280x2560,
#   <name>-tile.jpg (from the -hero capture), <name>-m.jpg 600x1299 (a 390x844 phone capture).
# zsh tools/shots-to-jpg.sh ks-home ks-rap ...   (pass the raw names; the suffix decides the size)
set -e
cd "${0:A:h}/.."
out=site/media/shots
for n in "$@"; do
  src=raw-shots/$n.png
  [[ -f $src ]] || { echo "missing $src"; exit 1; }
  case $n in
    *-hero) sips -s format jpeg -s formatOptions 82 -z 2560 1280 $src --out $out/$n.jpg >/dev/null
            # the work tile: the same top of the page, 1280 wide (a half-width tile on a large screen)
            sips -s format jpeg -s formatOptions 80 -z 2560 1280 $src --out $out/${n%-hero}-tile.jpg >/dev/null ;;
    *-tall) sips -s format jpeg -s formatOptions 82 -z 2000 1600 $src --out $out/$n.jpg >/dev/null ;;
    *-m)    sips -s format jpeg -s formatOptions 82 -z 1299 600 $src --out $out/$n.jpg >/dev/null ;;
    *)      sips -s format jpeg -s formatOptions 82 -z 1000 1600 $src --out $out/$n.jpg >/dev/null ;;
  esac
  echo "$n -> $(ls $out/$n.jpg 2>/dev/null || ls $out/${n%-hero}-tile.jpg)"
done
