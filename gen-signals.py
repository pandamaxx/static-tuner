#!/usr/bin/env python3
"""Writes signals.js. Lore comes verbatim from a 'frequency | line' text file.
Usage: python3 gen-signals.py lore-lines.txt > site/signals.js"""
import json, sys

lines = [l.rstrip("\n") for l in open(sys.argv[1], encoding="utf-8") if l.strip()]
assert all(" | " in l for l in lines), "every line needs 'frequency | line'"

extras = [
  {"id": "track-static", "label": "27.0 MHz", "type": "track", "title": "Static", "text": "Jack the System · Tragedies & Euphoria", "audioUrl": "audio/static.mp3", "startSec": 0, "durationSec": 16, "image": "img/jts-seal.webp"},
  {"id": "track-entropy", "label": "160.0 MHz", "type": "track", "title": "Entropy", "text": "Jack the System · Tragedies & Euphoria", "audioUrl": "audio/entropy.mp3", "startSec": 0, "durationSec": 16, "image": "img/jts-seal.webp"},
  {"id": "track-intoxica", "label": "200.0 MHz", "type": "track", "title": "Intoxica", "text": "Jack the System · Tragedies & Euphoria", "audioUrl": "audio/intoxica.mp3", "startSec": 0, "durationSec": 16, "image": "img/jts-seal.webp"},
  {"id": "track-clean-or-die", "label": "240.0 MHz", "type": "track", "title": "Clean or ×Die×", "text": "Jack the System · Tragedies & Euphoria", "audioUrl": "audio/clean-or-die.mp3", "startSec": 0, "durationSec": 16, "image": "img/jts-seal.webp"},
  {"id": "track-i-get-it-now", "label": "280.0 MHz", "type": "track", "title": "I Get It Now!", "text": "Jack the System · Tragedies & Euphoria", "audioUrl": "audio/i-get-it-now.mp3", "startSec": 0, "durationSec": 16, "image": "img/jts-seal.webp"},
  {"id": "vision-sun-moon", "label": "21.0 MHz", "type": "vision", "title": "Sun and Moon crest", "image": "img/crest-sun-moon.webp"},
  {"id": "vision-serpent-flask", "label": "180.0 MHz", "type": "vision", "title": "Serpent and Flask crest", "image": "img/crest-serpent-flask.webp"},
  {"id": "vision-crown-key", "label": "222.2 MHz", "type": "vision", "title": "Crown and Key crest", "image": "img/crest-crown-key.webp"},
  {"id": "vision-red-swirl", "label": "303.0 MHz", "type": "vision", "title": "Red Swirl crest", "image": "img/crest-red-swirl.webp"},
]

out = ["// The Static Tuner: every signal lives in this file.",
"//",
"// lore: one string per signal, written 'frequency | line'. Append a string to add a signal.",
"//   Frequency is a number plus MHz or kHz, shown exactly as written. Text is shown verbatim.",
"// signals: tracks and glitch visions. Append an object to add one (a song drop = one entry).",
"//   label 'NN.N MHz' | type 'track' or 'vision' | title | text | audioUrl (same site) |",
"//   startSec + durationSec (snippet window, loops) | image | releaseDate 'YYYY-MM-DD' (dark until then)",
"",
"export const lore = ["] + ["  " + json.dumps(l, ensure_ascii=False) + "," for l in lines] + ["];", "", "export const signals = ["] + ["  " + json.dumps(e, ensure_ascii=False) + "," for e in extras] + ["];", ""]
sys.stdout.write("\n".join(out))
