// The Static Tuner: every signal lives in this file.
//
// lore: one string per signal, written 'frequency | line'. Append a string to add a signal.
//   Frequency is a number plus MHz or kHz, shown exactly as written. Text is shown verbatim.
// signals: tracks and glitch visions. Append an object to add one (a song drop = one entry).
//   label 'NN.N MHz' | type 'track' or 'vision' | title | text | audioUrl (same site) |
//   startSec + durationSec (snippet window, loops) | image | releaseDate 'YYYY-MM-DD' (dark until then)

export const lore = [
  "33.3 MHz | Pulling truth from the static. If you can hear this, the dial already picked you.",
  "88.3 MHz | Seven. Seven. Three. Three. Three. Next of kin unclaimed. Repeat: nobody is coming. Nobody is coming.",
  "101.9 MHz | Unit 4 to dispatch, kid in the Civic stopped breathing at 3:33. Bag him or bless him, your fuckin' call.",
  "66.6 MHz | Clean or ×Die×. Ink's still wet on the form. Sign the left line or the right one. There is no middle.",
  "92.1 MHz | Ha. Ha. Ha. That's not a laugh. That's the motel ceiling counting how many of you are left.",
  "77.7 MHz | AIR is rationed after midnight. Breathe through your teeth. They meter the lungs of the poor first.",
  "104.5 MHz | RUN. Not from them. From the version of you they already bought.",
  "13.13 MHz | Baa. Baa. Baa. Sheeple broadcast, day 333. The shepherd eats at the food court. Ask him for the receipt.",
  "93.3 MHz | I get it now. I get it now. I get it now. [signal lost] ...it got me first.",
  "47.0 MHz | ORDO AB CHAO. The Latin is old. The lie is older. The guy selling it to you has real nice teeth.",
  "3.33 kHz | Coordinates: behind the dumpster on 3rd Street, under the bridge, inside your mother's prayer. Same place.",
  "89.9 MHz | Numbers for the faithful: 21. 9. 4. 13. Lighter, spoon, pawn slip, court date. Collect all four.",
  "111.1 MHz | The dealer and the deacon use the same hand signal. Watch the pinky. Watch it every fuckin' time.",
  "55.5 MHz | Sponsor voicemail, day 2: \"Pick up, you stubborn bastard. The sun still works. I checked.\"",
  "70.0 MHz | Prophecy: the high desert splits at the juniper line and everything you buried crawls out in your hoodie.",
  "123.4 MHz | Intercepted: \"Is the subject awake?\" \"Barely.\" \"Good. Awake ones tune in. Asleep ones just buy.\"",
  "99.6 MHz | Write your name where it says next of kin. I'll do the rest. I'm good at the rest. I'm shit at the start.",
  "8.08 MHz | The static isn't noise. It's every 3 a.m. you swore you'd quit, all screaming at once.",
  "33.33 MHz | INVENIES VERITATEM IN CHAO. For the back row: dig through the garbage, bitch. The truth's in there.",
  "144.0 MHz | Ha-Ha-Ha! Station test. If the laughing stops, check the bathroom. Kick the door. Don't knock.",
  "61.3 MHz | Do not trust the voice that sounds like you. It's been practicing.",
  "0.000 MHz | [dead air] [dead air] [someone breathing] [dead air] ...run.",
  "96.3 MHz | Weather for the damned: 40% chance of withdrawal, scattered cops, clearing by Thursday if you live.",
  "17.76 MHz | Your freedom was printed on credit. Payment's due. Collections is a man with no shadow and your exact walk.",
  "87.7 MHz | The sheep don't bleat anymore. They post. Same sound, nicer font.",
  "42.0 MHz | Jack the System is not a person. It's a crack in the drywall that learned how to rap.",
  "3.3 MHz | If found, return this body to the river. If clean, return it to the world. If neither, keep listening.",
  "108.0 MHz | I Get It Now! The cure was never in the bag. The bag was in the cure. Stop shaking it.",
  "66.9 MHz | The fallen don't have horns. They have lanyards, parking spots, and your name on a spreadsheet.",
  "333.0 MHz | End of transmission. You were never tuning the radio. The radio was tuning you.",
];

export const signals = [
  {"id": "track-static", "label": "27.0 MHz", "type": "track", "title": "Static", "text": "Jack the System · Tragedies & Euphoria", "audioUrl": "audio/static.mp3", "startSec": 0, "durationSec": 16, "image": "img/jts-seal.webp"},
  {"id": "track-entropy", "label": "160.0 MHz", "type": "track", "title": "Entropy", "text": "Jack the System · Tragedies & Euphoria", "audioUrl": "audio/entropy.mp3", "startSec": 0, "durationSec": 16, "image": "img/jts-seal.webp"},
  {"id": "track-intoxica", "label": "200.0 MHz", "type": "track", "title": "Intoxica", "text": "Jack the System · Tragedies & Euphoria", "audioUrl": "audio/intoxica.mp3", "startSec": 0, "durationSec": 16, "image": "img/jts-seal.webp"},
  {"id": "track-clean-or-die", "label": "240.0 MHz", "type": "track", "title": "Clean or ×Die×", "text": "Jack the System · Tragedies & Euphoria", "audioUrl": "audio/clean-or-die.mp3", "startSec": 0, "durationSec": 16, "image": "img/jts-seal.webp"},
  {"id": "track-i-get-it-now", "label": "280.0 MHz", "type": "track", "title": "I Get It Now!", "text": "Jack the System · Tragedies & Euphoria", "audioUrl": "audio/i-get-it-now.mp3", "startSec": 0, "durationSec": 16, "image": "img/jts-seal.webp"},
  {"id": "vision-sun-moon", "label": "21.0 MHz", "type": "vision", "title": "Sun and Moon crest", "image": "img/crest-sun-moon.webp"},
  {"id": "vision-serpent-flask", "label": "180.0 MHz", "type": "vision", "title": "Serpent and Flask crest", "image": "img/crest-serpent-flask.webp"},
  {"id": "vision-crown-key", "label": "222.2 MHz", "type": "vision", "title": "Crown and Key crest", "image": "img/crest-crown-key.webp"},
  {"id": "vision-red-swirl", "label": "303.0 MHz", "type": "vision", "title": "Red Swirl crest", "image": "img/crest-red-swirl.webp"},
  {"id": "vision-waveform", "label": "130.0 MHz", "type": "vision", "title": "The Waveform", "image": "img/vision-waveform.webp"},
  {"id": "vision-megaphone", "label": "215.0 MHz", "type": "vision", "title": "The Loudspeaker", "image": "img/vision-megaphone.webp"},
  {"id": "vision-twin-eyes", "label": "262.0 MHz", "type": "vision", "title": "Twin Eyes", "image": "img/vision-twin-eyes.webp"},
  {"id": "vision-rune", "label": "318.0 MHz", "type": "vision", "title": "The Serpent Rune", "image": "img/vision-rune.webp"},
];
