#!/usr/bin/env bash
# fabriquer.sh 01 → video/ep01.mp4 (décors et modèles de voix mis en cache dans .cache/)
set -euo pipefail
cd "$(dirname "$0")/.."; n=$1; W=.cache/ep$n; export MODELES=${MODELES:-.cache/modeles}; DEC=${DECORS:-.cache/decors}
mkdir -p "$W" "$DEC" "$MODELES" video; B=https://github.com/k2-fsa/sherpa-onnx/releases/download
for m in tts-models/sherpa-onnx-supertonic-3-tts-int8-2026-05-11 asr-models/sherpa-onnx-nemo-parakeet-tdt-0.6b-v3-int8; do
  [ -d "$MODELES/$(basename $m)" ] || curl -fL "$B/$m.tar.bz2" | tar xj -C "$MODELES"; done
[ -n "${GARDER_VOIX:-}" ] || node moteur/regie.js "episodes/ep$n.scenes.js" > /dev/null
for d in $( (node moteur/regie.js "episodes/ep$n.scenes.js"; grep -oE "fond\('[a-z_]+'" "episodes/ep$n.scenes.js" | cut -d"'" -f2) | sort -u); do
  [ -f "$DEC/$d.png" ] || python3 moteur/decors.py "$d" "$DEC/$d.png" 70 36; done
[ -n "${GARDER_VOIX:-}" ] || python3 moteur/voix.py "episodes/ep$n.json" "$W"
node moteur/film.js "episodes/ep$n.scenes.js" "$W" "$DEC" "$W/image.mp4"
python3 moteur/son.py "$W" "$W/mix.wav"
ffmpeg -v error -y -i "$W/image.mp4" -i "$W/mix.wav" -c:v copy -af loudnorm=I=-14:TP=-1.5:LRA=9,aresample=176400,alimiter=limit=0.7:level=0:attack=1:release=80 -ar 44100 -c:a aac -b:a 192k -movflags +faststart -shortest "video/ep$n.mp4"
echo "video/ep$n.mp4"
