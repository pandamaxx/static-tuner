import { lore, signals as extra } from "./signals.js";

const END = 333.3, LOCK = 0.08, RANGE = 0.45, RAD_PER_UNIT = Math.PI / 3, SZ = 480;
const $ = (s) => document.querySelector(s);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const buzz = (p) => ac && navigator.vibrate && navigator.vibrate(p);
const today = new Date().toISOString().slice(0, 10);
const TYPE = { track: "Transmission · Jack the System", lore: "Lore fragment", vision: "Glitch vision" };
const mhz = (label) => { const [n, u] = label.trim().split(/\s+/); return parseFloat(n) / (/^khz$/i.test(u) ? 1000 : 1); };

// ---------- signals: lore strings + track/vision objects, sorted by frequency ----------
const S = [
  ...lore.map((l) => {
    const i = l.indexOf(" | "), label = l.slice(0, i).trim();
    return { id: "lore-" + label.replace(/\s+/g, "").toLowerCase(), label, type: "lore", text: l.slice(i + 3) };
  }),
  ...extra,
].filter((s) => !s.releaseDate || s.releaseDate <= today)
  .map((s) => ({ ...s, frequency: mhz(s.label) }))
  .sort((a, b) => a.frequency - b.frequency);
const N = S.length, F = S.map((s) => s.frequency), FINAL = S[N - 1], U_MAX = N - 0.5;

// The dial is warped: every signal sits exactly one "unit" from its neighbours, so the
// clustered low frequencies and the close pairs (33.3/33.33) are as easy to hit as the rest.
function freqAt(u) {
  if (u >= N - 1) return F[N - 1] + (u - (N - 1)) / 0.5 * (Math.max(END, F[N - 1] + 0.3) - F[N - 1]);
  const i = Math.floor(u);
  return F[i] + (u - i) * (F[i + 1] - F[i]);
}
function unitAt(f) {
  if (f >= F[N - 1]) return clamp(N - 1 + (f - F[N - 1]) / (Math.max(END, F[N - 1] + 0.3) - F[N - 1]) * 0.5, 0, U_MAX);
  let i = 0;
  while (i < N - 2 && F[i + 1] <= f) i++;
  return clamp(i + (f - F[i]) / ((F[i + 1] - F[i]) || 1), 0, U_MAX);
}
const fmt = (f) => f < 1 ? [(f * 1000).toFixed(2), "kHz"] : [f.toFixed(2), "MHz"];

const q = new URLSearchParams(location.search).get("f");
const FIRST = S.findIndex((s) => s.label === "33.3 MHz");
let u = q !== null && !isNaN(parseFloat(q)) ? unitAt(parseFloat(q)) : Math.max(0.5, FIRST) - 0.5;
let nearest = null, strength = 0, locked = null, dragging = false, vision = null;

function tune(next, snap = false) {
  const prev = u;
  u = clamp(next, 0, U_MAX);
  const i = clamp(Math.round(u), 0, N - 1);
  let d = Math.abs(u - i);
  if (snap && d < 0.3) { u = i; d = 0; }
  const was = nearest;
  nearest = d < RANGE ? S[i] : null;
  strength = nearest ? 1 - d / RANGE : 0;
  if (nearest && nearest !== was) { buzz(12); loadVision(nearest); }
  if (dragging && Math.round(prev * 10) !== Math.round(u * 10)) buzz(2);
  const now = d <= LOCK ? S[i] : null;
  if (now !== locked) {
    locked = now;
    if (locked) {
      buzz(locked === FINAL ? [60, 40, 60, 40, 200] : [25, 40, 70]);
      history.replaceState(null, "", "?f=" + locked.frequency);
    }
    document.body.classList.toggle("eot", locked === FINAL);
  }
  render();
  audio();
}

function render() {
  const [n, unit] = locked ? locked.label.split(/\s+/) : fmt(freqAt(u));
  $("#freq").textContent = n; $("#unit").textContent = unit;
  $("#ring").style.transform = "rotate(" + u * 60 + "deg)";
  $("#dial").setAttribute("aria-valuetext", locked ? locked.label : n + " " + unit);
  document.querySelectorAll("#bars i").forEach((b, k) => b.classList.toggle("on", strength > k / 5));
  document.body.classList.toggle("locked", !!locked);
  $("#actions").hidden = !locked;
  $("#lockbadge").textContent = locked === FINAL ? "End of transmission" : locked ? TYPE[locked.type] : "";
}

const message = (s) => s.type === "lore" ? s.text : s.type === "track" ? s.title + "\n" + s.text : s.title;
const GLYPHS = "▓▒░#%&@$*/\\|<>01ΔΩ∆";
function decode() {
  const el = $("#line");
  if (!nearest) { el.textContent = "· · ·  searching the static  · · ·"; el.className = "dim"; return; }
  const t = message(nearest), keep = locked ? 1 : strength ** 1.6;
  let out = "";
  for (let k = 0; k < t.length; k++) {
    const c = t[k];
    out += c === " " || c === "\n" || ((k * 7919) % 101) / 101 < keep ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0];
  }
  el.textContent = out; el.className = "";
}

// ---------- input ----------
const dial = $("#dial");
let lastA = null, pointer = { x: 0, y: 0 };
const center = () => { const r = dial.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, r: r.width / 2 }; };
dial.addEventListener("pointerdown", (e) => {
  dial.setPointerCapture(e.pointerId); powerOn();
  const c = center(); dragging = true; lastA = Math.atan2(e.clientY - c.y, e.clientX - c.x);
});
dial.addEventListener("pointermove", (e) => {
  if (!dragging) return;
  const c = center(), a = Math.atan2(e.clientY - c.y, e.clientX - c.x);
  let da = a - lastA;
  if (da > Math.PI) da -= 2 * Math.PI;
  if (da < -Math.PI) da += 2 * Math.PI;
  lastA = a;
  tune(u + da / RAD_PER_UNIT);
});
const end = () => { if (!dragging) return; dragging = false; tune(u, true); };
dial.addEventListener("pointerup", end);
dial.addEventListener("pointercancel", end);
addEventListener("pointermove", (e) => { pointer = { x: e.clientX, y: e.clientY }; });
addEventListener("wheel", (e) => { e.preventDefault(); tune(Math.round(u * 10) / 10 + (e.deltaY > 0 ? -0.1 : 0.1)); }, { passive: false });
addEventListener("keydown", (e) => {
  const step = { ArrowRight: 0.1, ArrowUp: 0.1, ArrowLeft: -0.1, ArrowDown: -0.1 }[e.key];
  if (!step) return;
  e.preventDefault(); powerOn();
  tune(e.shiftKey ? Math.round(u) + Math.sign(step) : Math.round(u * 10) / 10 + step);
});

// ---------- sound ----------
let ac, band, noiseGain, el, lp, sigGain, osc, oscGain;
function powerOn() {
  $("#power").hidden = true;
  if (ac) return ac.resume();
  ac = new AudioContext();
  const buf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const noise = ac.createBufferSource();
  noise.buffer = buf; noise.loop = true;
  band = ac.createBiquadFilter(); band.type = "bandpass"; band.Q.value = 0.8;
  noiseGain = ac.createGain(); noiseGain.gain.value = 0;
  noise.connect(band).connect(noiseGain).connect(ac.destination);
  noise.start();
  el = new Audio(); el.preload = "auto";
  el.addEventListener("timeupdate", () => {
    const s = nearest;
    if (s && s.audioUrl && el.currentTime >= (s.startSec || 0) + (s.durationSec || 16)) el.currentTime = s.startSec || 0;
  });
  el.addEventListener("ended", () => { el.currentTime = nearest?.startSec || 0; el.play().catch(() => {}); });
  lp = ac.createBiquadFilter(); lp.type = "lowpass";
  sigGain = ac.createGain(); sigGain.gain.value = 0;
  ac.createMediaElementSource(el).connect(lp).connect(sigGain).connect(ac.destination);
  osc = ac.createOscillator(); osc.type = "triangle";
  const lfo = ac.createOscillator(), depth = ac.createGain();
  lfo.frequency.value = 5; depth.gain.value = 4;
  lfo.connect(depth).connect(osc.frequency); lfo.start();
  oscGain = ac.createGain(); oscGain.gain.value = 0;
  osc.connect(oscGain).connect(ac.destination); osc.start();
  audio();
}
function audio() {
  if (!ac) return;
  const t = ac.currentTime, s = strength, sig = nearest, track = sig && sig.audioUrl, eot = locked === FINAL;
  band.frequency.setTargetAtTime(250 + (u / U_MAX) * 4500, t, 0.04);
  noiseGain.gain.setTargetAtTime(eot ? 0 : 0.22 * (1 - 0.92 * s) * (dragging ? 1.25 : 1), t, eot ? 0.4 : 0.05);
  if (track) {
    if (el.dataset.id !== sig.id) { el.dataset.id = sig.id; el.src = sig.audioUrl + "#t=" + (sig.startSec || 0); }
    if (el.paused) el.play().catch(() => {});
  } else if (!el.paused) el.pause();
  sigGain.gain.setTargetAtTime(track ? s * s : 0, t, 0.05);
  lp.frequency.setTargetAtTime(300 + s ** 3 * 18000, t, 0.05);
  if (sig && !track) osc.frequency.setTargetAtTime(eot ? 55 : 110 * 2 ** ((S.indexOf(sig) * 5) % 24 / 12), t, eot ? 1.5 : 0.02);
  oscGain.gain.setTargetAtTime(sig && !track ? (eot ? 0.12 : 0.07 * s * s) : 0, t, 0.08);
}

// ---------- visions (image or title seen through the static, RGB split) ----------
const canvas = (w, h = w) => Object.assign(document.createElement("canvas"), { width: w, height: h });
const imgs = {};
const loadImg = (src) => imgs[src] ||= new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
async function loadVision(sig) {
  if (!sig.image) { if (nearest === sig) vision = null; return; }
  const img = await loadImg(sig.image);
  const c = canvas(SZ), g = c.getContext("2d");
  g.fillStyle = "#000"; g.fillRect(0, 0, SZ, SZ);
  if (img) { g.globalAlpha = sig.type === "track" ? 0.85 : 1; const k = Math.min(SZ / img.width, SZ / img.height); g.drawImage(img, (SZ - img.width * k) / 2, (SZ - img.height * k) / 2, img.width * k, img.height * k); g.globalAlpha = 1; }
  const ch = ["#f00", "#0f0", "#00f"].map((col) => {
    const t = canvas(SZ), tg = t.getContext("2d");
    tg.drawImage(c, 0, 0); tg.globalCompositeOperation = "multiply"; tg.fillStyle = col; tg.fillRect(0, 0, SZ, SZ);
    return t;
  });
  if (nearest === sig) vision = { sig, ch };
  return { sig, ch };
}

// ---------- sky: stars, breathing glow, neon static particles that settle into astrolabe orbits ----------
const sky = $("#sky"), sg = sky.getContext("2d"), stat = $("#static"), ng = stat.getContext("2d");
let W, H, dpr, img32, imgData;
function resize() {
  dpr = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight;
  sky.width = W * dpr; sky.height = H * dpr; sg.setTransform(dpr, 0, 0, dpr, 0, 0);
  stat.width = Math.ceil(W / 4); stat.height = Math.ceil(H / 4);
  imgData = ng.createImageData(stat.width, stat.height); img32 = new Uint32Array(imgData.data.buffer);
}
resize(); addEventListener("resize", resize);
const COLORS = ["#ff2bd6", "#2bf3ff", "#f5c04a", "#8a4dff", "#2fd6c3", "#d4202c"];
const stars = Array.from({ length: 170 }, () => ({ x: Math.random(), y: Math.random(), r: Math.random() * 1.3 + 0.2, p: Math.random() * 6, s: 0.5 + Math.random() * 2 }));
const ORBITS = [[1.12, 0.32, -0.35], [1.3, 0.55, 0.5], [1.5, 0.22, 0.15], [1.75, 0.8, -0.9]];
const parts = Array.from({ length: reduce ? 90 : 220 }, (_, k) => ({
  x: Math.random(), y: Math.random(), vx: (Math.random() - 0.5) * 0.006, vy: (Math.random() - 0.5) * 0.006,
  o: k % ORBITS.length, th: Math.random() * 6.283, w: (0.15 + Math.random() * 0.35) * (k % 2 ? 1 : -1), c: COLORS[k % COLORS.length],
}));
const PAL = new Uint32Array(64).map((_, i) => {
  const t = i % 10, v = Math.random() * 90 | 0;
  const [r, g, b] = [[255, 43, 214], [43, 243, 255], [245, 192, 74], [138, 77, 255], [212, 32, 44]][t] || [v, v, v];
  const k = t < 5 ? 0.3 + Math.random() * 0.4 : 1;
  return (255 << 24) | ((b * k) << 16) | ((g * k) << 8) | (r * k);
});
let seed = 7, settle = 0, look = { x: 0, y: 0 }, frame = 0;
function noise() {
  const n = img32.length, w = stat.width;
  for (let i = 0; i < n; i++) { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; img32[i] = PAL[seed & 63]; }
  const tear = (Math.random() * stat.height) | 0;
  img32.fill(0xff4ac0f5, tear * w, Math.min(n, (tear + 1) * w));
  ng.putImageData(imgData, 0, 0);
}

const vctx = $("#vision").getContext("2d");
function loop(ms) {
  requestAnimationFrame(loop);
  if (reduce && frame++ % 6) return;
  const t = ms / 1000, c = center(), eot = locked === FINAL;
  settle += ((locked ? 1 : strength * 0.35) - settle) * 0.06;

  sg.clearRect(0, 0, W, H);
  const breath = 0.16 + 0.07 * Math.sin(t * 0.8) + strength * 0.22 + (eot ? 0.3 : 0);
  const glow = sg.createRadialGradient(c.x, c.y, c.r * 0.2, c.x, c.y, c.r * 2.4);
  glow.addColorStop(0, "rgba(138,77,255," + breath + ")"); glow.addColorStop(0.5, "rgba(245,192,74," + breath * 0.25 + ")"); glow.addColorStop(1, "rgba(0,0,0,0)");
  sg.fillStyle = glow; sg.fillRect(0, 0, W, H);
  for (const s of stars) {
    sg.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(t * s.s + s.p));
    sg.fillStyle = "#fff"; sg.fillRect(s.x * W, s.y * H, s.r, s.r);
  }
  if (settle > 0.03) {
    sg.strokeStyle = eot ? "#f5c04a" : "rgba(245,192,74,.9)"; sg.lineWidth = 0.8;
    sg.globalAlpha = settle * 0.4;
    for (const [rr, fl, tilt] of ORBITS) { sg.beginPath(); sg.ellipse(c.x, c.y, c.r * rr, c.r * rr * fl, tilt, 0, 6.283); sg.stroke(); }
  }
  for (const p of parts) {
    p.x = (p.x + p.vx * (1 + (dragging ? 2 : 0)) + 1) % 1; p.y = (p.y + p.vy * (1 + (dragging ? 2 : 0)) + 1) % 1;
    p.th += p.w * 0.02;
    const [rr, fl, tilt] = ORBITS[p.o], ex = Math.cos(p.th) * c.r * rr, ey = Math.sin(p.th) * c.r * rr * fl;
    const ox = c.x + ex * Math.cos(tilt) - ey * Math.sin(tilt), oy = c.y + ex * Math.sin(tilt) + ey * Math.cos(tilt);
    const jx = (1 - settle) * (Math.random() - 0.5) * 6;
    sg.globalAlpha = 0.5 + settle * 0.5;
    sg.fillStyle = eot ? "#f5c04a" : p.c;
    sg.fillRect(p.x * W * (1 - settle) + ox * settle + jx, p.y * H * (1 - settle) + oy * settle + jx, 2, 2);
  }
  sg.globalAlpha = 1;

  noise();
  stat.style.opacity = eot ? 0 : 0.08 + 0.42 * (1 - strength);

  // the eye: brighter and faster near a signal, follows the pointer when idle
  const pulse = 1 + (0.015 + 0.03 * strength) * Math.sin(t * (1.5 + 9 * strength));
  const tx = clamp((pointer.x - c.x) / c.r, -1, 1) * c.r * 0.06, ty = clamp((pointer.y - c.y) / c.r, -1, 1) * c.r * 0.06;
  look.x += (tx - look.x) * 0.08; look.y += (ty - look.y) * 0.08;
  $("#eye").style.transform = "translate(" + look.x + "px," + look.y + "px) scale(" + pulse + ")";
  $("#eyewrap").style.boxShadow = "0 0 " + (20 + 50 * strength) + "px rgba(138,77,255," + (0.35 + 0.55 * strength) + ")";

  vctx.clearRect(0, 0, SZ, SZ);
  const v = vision && vision.sig === nearest ? vision : null;
  if (v && strength > 0) {
    const j = 1 - strength, kick = locked && !reduce && Math.random() < 0.03 ? 10 : 0;
    vctx.globalCompositeOperation = "lighter";
    vctx.globalAlpha = Math.min(1, strength * 1.3);
    v.ch.forEach((cv, k) => {
      const ox = (k - 1) * (j * 28 + kick);
      if (j < 0.03 || reduce) return vctx.drawImage(cv, ox, 0);
      for (let y = 0; y < SZ; y += 12) {
        const dx = Math.random() < j * 0.6 ? (Math.random() - 0.5) * j * 100 : 0;
        vctx.drawImage(cv, 0, y, SZ, 12, ox + dx, y, SZ, 12);
      }
    });
    vctx.globalCompositeOperation = "source-over";
    vctx.globalAlpha = 0.6 * j;
    vctx.drawImage(stat, 0, 0, SZ, SZ);
    vctx.globalAlpha = 1;
  }
  if (frame % 3 === 0 || reduce) decode();
  if (!reduce) frame++;
}

// ---------- frequency card ----------
const shareUrl = () => location.origin + "/?f=" + locked.frequency;
function wrap(g, text, x, y, max, lh) {
  const lines = [];
  for (const para of text.split("\n")) {
    let line = "";
    for (const w of para.split(" ")) {
      if (g.measureText(line + w).width > max && line) { lines.push(line.trim()); line = ""; }
      line += w + " ";
    }
    lines.push(line.trim());
  }
  lines.forEach((l, i) => g.fillText(l, x, y + i * lh));
  return lines.length;
}
async function card() {
  await document.fonts.ready;
  const sig = locked, W2 = 1080, H2 = 1350, c = canvas(W2, H2), g = c.getContext("2d");
  const [wm, ring, eye] = await Promise.all(["img/wordmark.webp", "img/ring.webp", "img/eye.webp"].map(loadImg));
  const vis = sig.image ? await loadVision(sig) : null;
  g.fillStyle = "#000"; g.fillRect(0, 0, W2, H2);
  const cx = 540, cy = 640, R = 270;
  const glow = g.createRadialGradient(cx, cy, 60, cx, cy, 700);
  glow.addColorStop(0, "rgba(138,77,255,.45)"); glow.addColorStop(0.5, "rgba(245,192,74,.08)"); glow.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = glow; g.fillRect(0, 0, W2, H2);
  g.fillStyle = "#fff";
  for (let k = 0; k < 260; k++) { g.globalAlpha = Math.random(); const r = Math.random() * 2.2; g.fillRect(Math.random() * W2, Math.random() * H2, r, r); }
  g.globalAlpha = 0.5; g.strokeStyle = "#f5c04a"; g.lineWidth = 1.5;
  for (const [rr, fl, tilt] of ORBITS) { g.beginPath(); g.ellipse(cx, cy, R * rr * 0.92, R * rr * fl * 0.92, tilt, 0, 6.283); g.stroke(); }
  g.globalAlpha = 1;
  if (wm) g.drawImage(wm, cx - 230, 28, 460, 460 * wm.height / wm.width);
  const ri = R * 0.612;
  g.save(); g.beginPath(); g.arc(cx, cy, ri, 0, 6.283); g.clip();
  if (vis) { g.globalCompositeOperation = "lighter"; vis.ch.forEach((ch, k) => g.drawImage(ch, cx - ri + (k - 1) * 4, cy - ri, ri * 2, ri * 2)); g.globalCompositeOperation = "source-over"; }
  else if (eye) g.drawImage(eye, cx - ri, cy - ri, ri * 2, ri * 2);
  g.restore();
  if (ring) { g.save(); g.translate(cx, cy); g.rotate(u * Math.PI / 3); g.shadowColor = "#ffb627"; g.shadowBlur = 30; g.drawImage(ring, -R, -R, R * 2, R * 2); g.restore(); }
  // hex frame + frequency
  const hy = 990, hw = 640, hh = 130;
  g.beginPath(); g.moveTo(cx - hw / 2, hy); g.lineTo(cx - hw / 2 + 60, hy - hh / 2); g.lineTo(cx + hw / 2 - 60, hy - hh / 2); g.lineTo(cx + hw / 2, hy); g.lineTo(cx + hw / 2 - 60, hy + hh / 2); g.lineTo(cx - hw / 2 + 60, hy + hh / 2); g.closePath();
  g.fillStyle = "rgba(0,0,0,.7)"; g.fill(); g.shadowColor = "#ffb627"; g.shadowBlur = 18; g.strokeStyle = "#f5c04a"; g.lineWidth = 3; g.stroke(); g.shadowBlur = 0;
  const [num, unit] = sig.label.split(/\s+/);
  g.font = "700 96px 'Space Mono'"; g.textBaseline = "middle"; g.textAlign = "left";
  const nw = g.measureText(num).width; g.font = "700 34px 'Space Mono'"; const uw = g.measureText(unit).width;
  const x0 = cx - (nw + 18 + uw) / 2;
  g.font = "700 96px 'Space Mono'";
  g.fillStyle = "#ff2bd6"; g.fillText(num, x0 + 4, hy + 4); g.fillStyle = "#2bf3ff"; g.fillText(num, x0 - 4, hy + 4); g.fillStyle = "#fff"; g.fillText(num, x0, hy + 4);
  g.font = "700 34px 'Space Mono'"; g.fillStyle = "#f5c04a"; g.fillText(unit, x0 + nw + 18, hy + 14);
  g.textAlign = "center"; g.textBaseline = "alphabetic";
  if (sig.type === "lore") { g.font = "28px 'Space Mono'"; g.fillStyle = "#ECEAE4"; wrap(g, sig.text, cx, 1112, 960, 38); }
  else { g.font = "700 46px Cinzel"; g.fillStyle = "#ECEAE4"; g.fillText(sig.title, cx, 1125); g.font = "26px 'Space Mono'"; g.fillStyle = "rgba(236,234,228,.75)"; g.fillText(sig.type === "track" ? sig.text : TYPE.vision, cx, 1170); }
  g.fillStyle = "#f5c04a"; g.font = "600 34px Cinzel"; g.fillText(sig === FINAL ? "End of transmission" : "Pulling truth from the static", cx, 1262);
  g.fillStyle = "#2bf3ff"; g.font = "22px 'Space Mono'"; g.fillText(shareUrl().replace(/^https?:\/\//, ""), cx, 1300);
  g.fillStyle = "rgba(245,192,74,.7)"; g.font = "18px 'Space Mono'"; g.fillText("The Static Tuner · Shadow Entropy · Jack Alexander Reich", cx, 1333);
  g.fillStyle = "rgba(0,0,0,.18)";
  for (let y = 0; y < H2; y += 4) g.fillRect(0, y, W2, 2);
  return new Promise((ok) => c.toBlob(ok, "image/png"));
}
const fileName = () => "static-tuner-" + locked.label.replace(/\s+/g, "") + ".png";
function toast(t) { const e = $("#toast"); e.textContent = t; e.hidden = false; setTimeout(() => (e.hidden = true), 2200); }
function download(blob) {
  const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: fileName() });
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
$("#download").onclick = async () => download(await card());
$("#share").onclick = async () => {
  const blob = await card(), url = shareUrl();
  const file = new File([blob], fileName(), { type: "image/png" });
  const text = locked.label + " on The Static Tuner. Pulling truth from the static.";
  try {
    if (navigator.canShare && navigator.canShare({ files: [file] })) return await navigator.share({ files: [file], title: "The Static Tuner", text: text + " " + url });
    if (navigator.share) return await navigator.share({ title: "The Static Tuner", text, url });
  } catch (e) { if (e.name === "AbortError") return; }
  download(blob);
  try { await navigator.clipboard.writeText(url); toast("Card saved, link copied"); } catch { toast("Card saved"); }
};

window.staticTuner = {
  signals: S,
  tuneTo(label) { tune(S.findIndex((s) => s.label === label), true); },
  tune, card,
  get state() { return { u, label: $("#freq").textContent + " " + $("#unit").textContent, locked: locked && locked.label, type: locked && locked.type, strength, eot: locked === FINAL, line: $("#line").textContent, audio: el ? { src: el.src, paused: el.paused, t: +el.currentTime.toFixed(2) } : null }; },
};

$("#poweron").onclick = powerOn;
tune(u, q !== null);
if (q !== null && locked) $("#powertext").textContent = "A signal is waiting at " + locked.label;
requestAnimationFrame(loop);
