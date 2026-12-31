#!/usr/bin/env bash
# Build the PQ Vault launch film audio + final MP4 from already-rendered frames.
# Assumes: compose/audio.py ran (writes $TMP/vo_full.wav, $TMP/music.wav)
#          and frames exist at $TMP/frames/f_00000.jpg … f_02549.jpg
# Usage: PQFILM_TMP=/tmp/pqfilm bash compose/mix.sh
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
VIDEO="$(dirname "$HERE")"
DOCS="$(dirname "$VIDEO")"
TMP="${PQFILM_TMP:-/tmp/pqfilm}"
VO_OUT="$DOCS/demo-voiceover.mp3"
MP4_OUT="$DOCS/demo.mp4"

# 1. narration stem: +4.3 dB linear gain (VO-only track, aligned to picture)
ffmpeg -y -v error -i "$TMP/vo_full.wav" -af "volume=4.3dB" -ar 48000 -c:a pcm_s16le "$TMP/vo_norm.wav"
ffmpeg -y -v error -i "$TMP/vo_norm.wav" -c:a libmp3lame -b:a 192k -ar 48000 \
  -metadata title="PQ Vault — Launch Film Voiceover" -metadata artist="PQ Vault" "$VO_OUT"

# 2. music bed (×0.42) ducked under narration, mixed with VO
ffmpeg -y -v error -i "$TMP/music.wav" -i "$TMP/vo_norm.wav" -filter_complex \
"[0:a]volume=0.42[m];[1:a]asplit=2[v1][v2];[m][v2]sidechaincompress=threshold=0.05:ratio=2.2:attack=30:release=600:makeup=1[md];[md][v1]amix=inputs=2:weights=1 1:normalize=0[mix]" \
  -map "[mix]" -ar 48000 -c:a pcm_s16le "$TMP/mix_raw.wav"

# 3. linear loudness trim to −16.0 LUFS integrated (measured on mix_raw.wav: I −16.09, TP −1.37, LRA 4.80, thresh −27.33)
ffmpeg -y -v error -i "$TMP/mix_raw.wav" -af \
"loudnorm=I=-16.0:TP=-1.5:LRA=11:measured_I=-16.09:measured_TP=-1.37:measured_LRA=4.80:measured_thresh=-27.33:offset=0.15:linear=true" \
  -ar 48000 -c:a pcm_s16le "$TMP/mix.wav"

# 4. mux: 30 fps H.264 High / yuv420p + AAC-LC 192k, faststart
ffmpeg -y -v error -framerate 30 -i "$TMP/frames/f_%05d.jpg" -i "$TMP/mix.wav" \
  -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -profile:v high -level 4.1 -r 30 \
  -color_primaries bt709 -color_trc bt709 -colorspace bt709 \
  -c:a aac -b:a 192k -ar 48000 -ac 2 -movflags +faststart -shortest "$MP4_OUT"
echo "wrote $VO_OUT and $MP4_OUT"
