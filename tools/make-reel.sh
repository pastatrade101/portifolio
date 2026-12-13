#!/bin/zsh
# Builds the hero showreel from screenshots of the live sites (raw-shots/reel-*.png: 1440 px wide pages at 2x,
# from their top; node tools/shoot-live.mjs tools/shots-reel.json raw-shots).
# The film: each site fills the whole frame under a slim browser bar with its address, holds, then scrolls
# down its page; 0.5 s dissolves between sites. No audio.
# The poster (shown before play, beside the hero's headline box): the first site in a browser window on the
# right of the ground, clear of the box.
# Needs the bars: python3 tools/reel-bars.py && node tools/shoot-live.mjs tools/shots-reel-bars.json .reel
# Output: site/media/reel.mp4 (1600x900, 30 fps, H.264) and site/media/reel-poster.jpg.
set -e
cd "${0:A:h}/.."
mkdir -p .reel site/media
GROUND=0xebe6dd
BAR=0xf5f2ec
INK=0x12151b
ORDER=(gf zv k2a em zm pz pt)
DUR=5.5; FADE=0.5
W=1600; H=900; BH=40; CH=$((H-BH)); SCROLL=1300

for k in $ORDER; do
  [[ -f .reel/bar-$k.png ]] || { echo "missing .reel/bar-$k.png (see the header)"; exit 1; }
  ffmpeg -y -loglevel error -i raw-shots/reel-$k.png -vf "scale=${W}:-1:flags=lanczos" .reel/$k-full.png
  # the bar on top, the page under it: hold 0.9 s, ease down over 3.8 s, hold
  ffmpeg -y -loglevel error -loop 1 -framerate 30 -t $DUR -i .reel/bar-$k.png -loop 1 -framerate 30 -t $DUR -i .reel/$k-full.png \
    -filter_complex "[0:v]pad=${W}:${H}:0:0:color=${BAR}[bg];[1:v]crop=${W}:${CH}:0:'min(ih-${CH}, ${SCROLL}*if(lt(t,0.9),0,if(gt(t,4.7),1,0.5-0.5*cos(PI*(t-0.9)/3.8))))'[p];[bg][p]overlay=0:${BH}:shortest=1,format=yuv420p[v]" \
    -map "[v]" -r 30 -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p .reel/$k.mp4
done

# chain the dissolves
inputs=(); for k in $ORDER; do inputs+=(-i .reel/$k.mp4); done
fc=""; prev="[0:v]"
for i in {1..$((${#ORDER}-1))}; do
  off=$(echo "$DUR*$i - $FADE*$i" | bc)
  fc+="${prev}[$i:v]xfade=transition=fade:duration=${FADE}:offset=${off}[x$i];"
  prev="[x$i]"
done
fc=${fc%;}
ffmpeg -y -loglevel error $inputs -filter_complex "$fc" -map "$prev" -r 30 -c:v libx264 -preset slow -crf 26 -pix_fmt yuv420p -movflags +faststart -an site/media/reel.mp4

# the poster: the first site's top in a window (content 720x450 at x 820, y 241, its bar above at y 209) on the
# ground, a soft shadow under it
WX=820; WY=209; WW=720; PB=32; PH=450
ffmpeg -y -loglevel error -f lavfi -i "color=c=${GROUND}:s=${W}x${H}" -i raw-shots/reel-${ORDER[1]}.png -frames:v 1 \
  -filter_complex "[0:v]drawbox=x=$((WX+8)):y=$((WY+22)):w=${WW}:h=$((PB+PH)):color=${INK}@0.22:t=fill,boxblur=28:2,drawbox=x=${WX}:y=${WY}:w=${WW}:h=${PB}:color=${BAR}:t=fill,drawbox=x=${WX}:y=$((WY+PB-1)):w=${WW}:h=1:color=${INK}@0.14:t=fill,drawbox=x=$((WX+14)):y=$((WY+12)):w=8:h=8:color=${INK}@0.22:t=fill,drawbox=x=$((WX+28)):y=$((WY+12)):w=8:h=8:color=${INK}@0.22:t=fill,drawbox=x=$((WX+42)):y=$((WY+12)):w=8:h=8:color=${INK}@0.22:t=fill[g];[1:v]scale=${WW}:-1:flags=lanczos,crop=${WW}:${PH}:0:0[s];[g][s]overlay=${WX}:$((WY+PB))" \
  -q:v 3 site/media/reel-poster.jpg
ffprobe -v error -show_entries format=duration,size -show_entries stream=width,height,codec_name,r_frame_rate -of compact site/media/reel.mp4
