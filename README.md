# The Static Tuner

A Shadow Entropy web toy. Spin the gold ouroboros to tune through neon static. Near a hidden frequency the violet eye wakes up, the noise thins, and the signal bleeds through; land on it and it locks, and the static particles settle into astrolabe orbits. Signals are lore transmissions, Jack the System track snippets, and glitch visions of the Shadow Entropy crests. Every lock gives you a frequency card (1080x1350 PNG) that deep-links back to that frequency. 333.0 MHz is the end of transmission.

*Pulling truth from the static.* Founder: Jack Alexander Reich.

Live: https://static-tuner-shadow-entropy.vercel.app

## Controls
- Media deck: Play/Pause (ouroboros play button), Prev/Next skip (chevrons), Mute/Unmute (megaphone) and track scrub bar.
- Signal Bank: tap **Lock frequency** on any tuned signal to save it to the categorized bank below (Lore, Tracks, Visions). Banking 100% unlocks the **333 Vault** (Shadow Entropy banner, Jack the System 333 seal, 333 Overdrive harmonic mode, and 100% completion card). Preview with `/?vault=333`.
- Phone: drag around the ouroboros ring. Haptics pulse near a signal and on lock (on browsers that support vibration).
- Desktop: drag the ring, scroll wheel, arrow keys (Shift + arrow jumps to the next signal).
- Deep link: `/?f=33.3` opens tuned to 33.3 MHz. Frequencies are in MHz, so 3.33 kHz is `/?f=0.00333`.
- The dial is warped on purpose: every signal is the same distance from its neighbours (60 degrees of ring), so 0.000 MHz, 3.33 kHz and close pairs like 33.3 / 33.33 are as easy to land on as 333.0.

## Add a signal
Everything lives in `signals.js`.

**New lore line:** append one string to the `lore` array, written `"frequency | line"`:
```js
  "77.0 MHz | Your new line, exactly as it should read.",
```
The frequency label is shown exactly as written (`MHz` or `kHz`), and the line is shown verbatim.

**New song drop:** append one object to the `signals` array:
```js
  {"id": "track-new-song", "label": "260.0 MHz", "type": "track", "title": "New Song",
   "text": "Jack the System", "audioUrl": "audio/new-song.mp3", "startSec": 0, "durationSec": 16,
   "image": "img/jts-seal.webp", "releaseDate": "2027-01-13"},
```
- `audioUrl` must be on this site (same origin, so it can be mixed into the static). Drop a short clip into `audio/`, or point at a full track and set `startSec`; the snippet loops inside `startSec` to `startSec + durationSec`.
- `releaseDate` (optional): the signal stays dark until that day. Use it as a release teaser.
- Glitch visions use `"type": "vision"` with a `title` and an `image`. Add `"video": "video/loop.mp4"` (a silent, square, looping mp4) to make it an animated vision: it plays inside the dial and pauses when you tune away. `THEY HATE US` at 177.7 MHz is the first one.

No other code changes are needed. Cut a 16 s clip with ffmpeg:
```
ffmpeg -ss 75 -t 16 -i full.mp3 -af "afade=t=in:d=0.6,afade=t=out:st=15:d=1" -b:a 96k audio/new-song.mp3
```

## Files
- `index.html`, `style.css`, `app.js`: the whole toy. No build step, no backend.
- `signals.js`: the signal data. The lore lines were generated verbatim from Entropy's `frequency | line` file by `gen-signals.py`. On Dec 25 the lore was trimmed by a third, from 30 lines to 20 (the dropped frequencies are listed in `gen-signals.py`). There are 34 signals in all: 20 lore, 5 tracks, 9 visions.
- `verify.py`: Playwright check (`python3 verify.py <url> <out-dir>`).

## Art
The ouroboros dial and the eye come from Jack's 05-aesthetic-video loop. The header wordmark is his gothic caduceus wordmark (03), the app mark is his SE monogram (01), and the glitch visions are his four crests (02) plus four emblems from his Dec 17 uploads: the waveform eye (03), the loudspeaker caduceus (04), the serpent rune (11) and the twin eyes (14). The ring was re-cut with more room so the snake's head is fully visible. The Jack the System seal comes from the brand kit. Nothing here is a flat vector emblem.

## Binary assets
All of the deployed site's files are in this repo: `audio/*.mp3` (16 s clips from the Jack the System album on Jackify), `img/*` (webp/png crops of the art above), `video/they-hate-us.mp4` (the looping THEY HATE US vision), `fonts/` (Cinzel, Space Mono, OFL), `og.jpg` and `icon.png`. Clone it and serve the folder as-is; there's no build step.
