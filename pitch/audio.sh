#!/usr/bin/env bash
# Música de fondo (Kevin MacLeod, CC BY 4.0) y efectos de sonido propios generados con ffmpeg.
# Salida: public/musica/inspired.mp3 y public/sfx/*.wav (no se commitean; este script los recrea).
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p public/musica public/sfx

[ -s public/musica/inspired.mp3 ] || curl -fsSL -A "Mozilla/5.0" \
  -o public/musica/inspired.mp3 "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Inspired.mp3"

g() { ffmpeg -v error -y -f lavfi -i "$2" -ar 48000 -ac 2 "public/sfx/$1.wav"; }
# Tonos con decaimiento exponencial (campanas) y ruido filtrado (whoosh, clicks, sello).
tono() { echo "sine=f=$1:d=$2,afade=t=out:st=0:d=$2:curve=exp,volume=$3"; }
g whoosh  "anoisesrc=c=pink:d=0.7:a=0.6,bandpass=f=900:w=1400,afade=t=in:d=0.35:curve=qsin,afade=t=out:st=0.35:d=0.35:curve=qsin,volume=0.6"
g click   "anoisesrc=c=white:d=0.018:a=0.8,highpass=f=2500,afade=t=out:st=0:d=0.018,volume=0.5"
g tecla   "anoisesrc=c=white:d=0.012:a=0.5,bandpass=f=3500:w=2000,afade=t=out:st=0:d=0.012,volume=0.35"
g toggle  "$(tono 1600 0.06 0.25),aformat=channel_layouts=mono[a];anoisesrc=c=white:d=0.015:a=0.6,highpass=f=3000,aformat=channel_layouts=mono[b];[a][b]amix=inputs=2:normalize=0"
g sello   "$(tono 85 0.35 0.9),aformat=channel_layouts=mono[a];anoisesrc=c=brown:d=0.12:a=0.9,lowpass=f=600,afade=t=out:st=0:d=0.12,aformat=channel_layouts=mono[b];[a][b]amix=inputs=2:normalize=0"
g exito   "$(tono 880 0.9 0.3)[a];$(tono 1320 0.9 0.2),adelay=90[b];[a][b]amix=inputs=2:normalize=0"
g emitir  "$(tono 523 0.7 0.25)[a];$(tono 659 0.7 0.22),adelay=110[b];$(tono 784 0.9 0.22),adelay=220[c];[a][b][c]amix=inputs=3:normalize=0"
g aviso   "$(tono 988 0.5 0.35)[a];$(tono 1319 0.8 0.35),adelay=140[b];[a][b]amix=inputs=2:normalize=0"
g error   "$(tono 220 0.45 0.35)[a];$(tono 233 0.45 0.25)[b];[a][b]amix=inputs=2:normalize=0"
# Normaliza cada efecto a un pico de -3 dB; el balance final se ajusta en la mezcla (src/Pitch.tsx).
for f in public/sfx/*.wav; do
  pico=$(ffmpeg -hide_banner -i "$f" -af volumedetect -f null - 2>&1 | sed -n 's/.*max_volume: \(-*[0-9.]*\) dB/\1/p')
  ffmpeg -v error -y -i "$f" -af "volume=$(awk "BEGIN{print -3 - ($pico)}")dB" "$f.tmp.wav" && mv "$f.tmp.wav" "$f"
done
ls public/sfx public/musica
