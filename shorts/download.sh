#!/usr/bin/env bash
# Downloads the 20 selected shorts with the ORIGINAL (English) audio track into this folder.
# Needs yt-dlp (pip install yt-dlp) and ffmpeg. Run from a home/residential connection.
cd "$(dirname "$0")"
while read -r id title; do
  yt-dlp -f "bv*+ba[format_note*=original]/bv*+ba[language^=en]/bv*+ba/b" \
    --merge-output-format mp4 -o "%(upload_date)s_${id}_%(title)s.%(ext)s" \
    "https://www.youtube.com/shorts/$id"
done < list.txt
