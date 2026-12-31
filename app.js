(() => {
const $ = s => document.querySelector(s), { S, cam, to } = Scene, body = document.body;
const FM = window.FM = { fast: 1 };                                 // used only while testing
const reel = ms => ms / FM.fast;

/* ---------- a station can be left at any moment: whatever was waiting simply never continues ---------- */
let tok = {};
const keep = p => { const t = tok; return p.then(v => t === tok ? v : new Promise(() => {})); };
const wait = ms => keep(new Promise(r => setTimeout(r, reel(ms))));

/* ---------- files ---------- */
const blobs = {}, bufs = {};
const blob = f => blobs[f] ||= fetch(f).then(r => { if (!r.ok) throw Error(f); return r.blob(); }).catch(e => { delete blobs[f]; throw e; });
const img = n => blob(`i/${n}.${n === 'mask' ? 'png' : 'jpg'}`).then(b => new Promise((y, x) => { const i = new Image(); i.onload = () => y(i); i.onerror = x; i.src = URL.createObjectURL(b); }));

/* ---------- sound ---------- */
let ctx, master, vol, voiceIn, radioG, cleanG, an, bins, crowdBus, sfxBus, musicG, muEl, loops = {};
const MASTER = .95;
function audioOn() {
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {}
  ctx = new (window.AudioContext || window.webkitAudioContext)(); ctx.resume();
  const G = (v, d) => { const g = ctx.createGain(); g.gain.value = v; if (d) g.connect(d); return g; };
  const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -12; comp.ratio.value = 4; comp.attack.value = .004; comp.release.value = .22; const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -4; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = .001; lim.release.value = .12; const out = G(.86); comp.connect(lim).connect(out).connect(ctx.destination);
  master = G(MASTER, comp); vol = G(0, master);
  an = ctx.createAnalyser(); an.fftSize = 512; an.smoothingTimeConstant = .6; bins = new Uint8Array(an.fftSize); an.connect(vol);
  /* the host comes out of a small wooden speaker; Youssef's last message does not */
  const hp = ctx.createBiquadFilter(), pk = ctx.createBiquadFilter(), lp = ctx.createBiquadFilter(), sh = ctx.createWaveShaper();
  hp.type = 'highpass'; hp.frequency.value = 170; pk.type = 'peaking'; pk.frequency.value = 1900; pk.gain.value = 4; pk.Q.value = .8; lp.type = 'lowpass'; lp.frequency.value = 5600;
  sh.curve = Float32Array.from({ length: 1024 }, (_, i) => Math.tanh((i / 511.5 - 1) * 1.7) / Math.tanh(1.7));
  voiceIn = G(1); radioG = G(.78, an); cleanG = G(.22, an); voiceIn.connect(hp).connect(pk).connect(lp).connect(sh).connect(radioG); voiceIn.connect(cleanG);
  const cf = ctx.createBiquadFilter(); cf.type = 'highpass'; cf.frequency.value = 110; cf.connect(vol); crowdBus = G(.62, cf);
  sfxBus = G(.8, master); musicG = G(0, vol);
  muEl = new Audio(); muEl.preload = 'auto'; muEl.playsInline = true; ctx.createMediaElementSource(muEl).connect(musicG);
  muEl.src = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA='; muEl.play().catch(() => {});
}
addEventListener('pointerdown', () => ctx && ctx.state !== 'running' && ctx.resume());
document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) { ctx.suspend(); muEl.dataset.on && muEl.pause(); } else { ctx.resume(); muEl.dataset.on && muEl.play().catch(() => {}); } });
const load = f => bufs[f] ||= blob(f).then(b => b.arrayBuffer()).then(b => new Promise((y, n) => ctx.decodeAudioData(b, y, n))).catch(e => { delete bufs[f]; throw e; });
const glide = (g, v, t = .4) => { const n = ctx.currentTime; g.gain.cancelScheduledValues(n); g.gain.setTargetAtTime(v, n, t / 3); };
function loop(name, file, v = 0, pan = 0, dest = null) {            // endless ambience with an invisible seam
  const L = loops[name] = { g: ctx.createGain(), p: ctx.createStereoPanner ? ctx.createStereoPanner() : ctx.createGain(), src: null }; L.g.gain.value = v; if (L.p.pan) L.p.pan.value = pan; L.g.connect(L.p).connect(dest || vol);
  return load(file).then(b => { const x = Math.min(b.length >> 2, ctx.sampleRate * 1.2 | 0), n = b.length - x, o = ctx.createBuffer(b.numberOfChannels, n, b.sampleRate);
    for (let c = 0; c < b.numberOfChannels; c++) { const s = b.getChannelData(c), d = o.getChannelData(c); d.set(s.subarray(0, n)); for (let i = 0; i < x; i++) { const p = i / x * Math.PI / 2; d[i] = s[i] * Math.sin(p) + s[n + i] * Math.cos(p); } }
    const s = L.src = ctx.createBufferSource(); s.buffer = o; s.loop = true; s.connect(L.g); s.start(); });
}
const amb = (n, v, t) => loops[n] && glide(loops[n].g, v, t);
const pan = (n, v, t = 2) => loops[n]?.p.pan && loops[n].p.pan.setTargetAtTime(v, ctx.currentTime, t / 3);
let live = new Set();
/* seconds of near silence at the start of each recording: skipped, so a reaction lands exactly when it should */
const LEAD = { laugh1: .1, laugh2: .42, laugh3: .08, laugh4: .95, clap: .1, applause: .4, cheer: .4, aww: .07, ouch: 1, roar: .6, fanfare: .14, newsflip: .22, page: .2, shutter: .06, sparkle: .2, tick: .09, match: .09, thunder: .08, fw_a: .12, fw_b: .62, fw_c: .08, clunk: .02 };
const lat = () => Math.min(.5, ctx.outputLatency || 0);              // wireless headphones play late; the pictures wait for them
function fx(name, { v = 1, bus = sfxBus, at = 0, rate = 1, pan = 0, max = 0 } = {}) {
  const h = { stop() {}, fade() {} }, asked = performance.now(); if (!ctx) return h;
  load(`a/${name}.mp3`).then(b => { if (h.dead || performance.now() - asked > 1500) return; const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = v;
    if (pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; s.connect(g).connect(p).connect(bus); } else s.connect(g).connect(bus);
    const n = ctx.currentTime + at, skip = LEAD[name] || 0; if (skip) { g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(v, n + .02); } s.start(n, skip); if (max) { g.gain.setTargetAtTime(0, ctx.currentTime + at + max, .12); s.stop(ctx.currentTime + at + max + .8); }
    h.fade = (to, t = .5) => glide(g, to, t); h.stop = () => { glide(g, 0, .2); try { s.stop(ctx.currentTime + .35); } catch {} }; live.add(h); s.onended = () => live.delete(h); }).catch(() => {});
  h.stop = () => { h.dead = true; }; return h;
}
const HOLD = { laugh1: 1.7, laugh2: 2, laugh3: 2.1, laugh4: 2.6, clap: 2.1, applause: 3, cheer: 1.9, aww: 1.5, ouch: 1.6, drumroll: 2.7, roar: 4 };
const LOUD = { laugh1: 1, laugh2: .95, laugh3: 1.05, laugh4: 1, clap: .8, applause: .9, cheer: 1, aww: 1.1, ouch: 1, drumroll: .9, roar: 1 };
let lastCrowd = null;
function crowd(n) {                                                  // the room reacts; the tail stays underneath the next line
  lastCrowd?.fade(.12, .8); const h = lastCrowd = fx(n, { v: LOUD[n] || 1, bus: crowdBus, max: n === 'drumroll' ? 2.6 : 0 });
  const a = S.party; to(S, { party: 1 }, 200).then(() => setTimeout(() => to(S, { party: a > .9 ? 0 : a }, 1500), 1600)); setTimeout(() => h.fade(.28, 1.6), HOLD[n] * 1000 - 200); return h;
}
let muWant = '';
async function music(name, v = .3, { from = 0, loop = true, fade = 1.2 } = {}) {
  if (!name) { muWant = ''; delete muEl.dataset.on; glide(musicG, 0, fade); setTimeout(() => { if (!muWant) muEl.pause(); }, fade * 1000 + 300); return; }
  if (muWant === name) return glide(musicG, v, fade);
  muWant = name; if (!muEl.paused) { glide(musicG, 0, .4); await new Promise(r => setTimeout(r, 350)); } if (muWant !== name) return;
  try { const u = URL.createObjectURL(await blob(name.includes('/') ? name : `a/${name}.mp3`)); if (muWant !== name) return; muEl.src = u; muEl.loop = loop; muEl.currentTime = from; muEl.dataset.on = 1; await muEl.play(); glide(musicG, v, fade); } catch {}
}

/* ---------- words ---------- */
const cap = $('#cap'), line = $('#line'), who = $('#who'); let shown = null;
function words(c, name) { if (c === shown) return; shown = c; cap.classList.add('on'); who.textContent = name; line.dir = 'auto'; line.replaceChildren(...c[2].split(' ').flatMap(w => { const s = document.createElement('span'); s.textContent = w; s.dir = 'auto'; return [s, ' ']; })); }
function sing(c, t) { let n = 0; const w = c[5]; if (w) { [...line.children].forEach((s, i) => s.classList.toggle('on', t >= w[i] - .05)); return; } const p = (t - c[0]) / Math.max(.25, c[1] - c[0]) * c[2].length; for (const s of line.children) { s.classList.toggle('on', p >= n - 1); n += s.textContent.length + 1; } }
function hush() { shown = null; cap.classList.remove('on'); line.replaceChildren(); who.textContent = ''; }

/* ---------- voices ---------- */
let voice = null, talking = false;
const TINT = { host: [1, .66, .3], you: [1, .42, .5] };
function speak(buf, a, b, cues, name, onCue) {
  lastCrowd?.fade(.2, .5); const t = tok; return keep(new Promise(done => {
    const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buf; s.connect(g).connect(voiceIn); const t0 = ctx.currentTime + .02, dur = Math.max(.05, b - a), fin = t0 + dur / FM.fast; g.gain.setValueAtTime(1, Math.max(t0, fin - .05)); g.gain.linearRampToValueAtTime(0, fin); talking = true; voice = s; let said = -1, over = false;
    s.playbackRate.value = FM.fast; s.start(t0, a, dur);
    const tick = () => { if (over || t !== tok) return; const now = a + Math.max(0, ctx.currentTime - lat() - t0) * FM.fast; let k = -1; cues.forEach((c, i) => { if (now >= c[0] - .08) k = i; }); if (k >= 0) { if (k !== said) { said = k; onCue?.(cues[k][4] ?? k); } words(cues[k], name); sing(cues[k], now); } requestAnimationFrame(tick); }; tick();
    const end = () => { if (over) return; over = true; if (voice === s) { talking = false; voice = null; } if (t === tok) for (const e of line.children) e.classList.add('on'); done(); };
    s.onended = end;
  }));
}
/* host line; only = which cues to use; the audience answers in the gaps */
async function say(n, { only, onCue, last = 0 } = {}) {
  const buf = await keep(load(`a/h${n}.mp3`)), all = H[n]; body.classList.remove('you'); to(S, { tint: TINT.host }, 300);
  const use = (only || all.map((_, i) => i)); if (muWant) glide(musicG, muBed * .45, .3);
  let i = 0; while (i < use.length) {
    let j = i; while (j + 1 < use.length && use[j + 1] === use[j] + 1 && !all[use[j]][3]) j++;
    const A = use[i], B = use[j], a = A ? Math.max((all[A - 1][1] + all[A][0]) / 2, all[A][0] - .12) : Math.max(0, all[0][0] - .1), b = Math.min(all[B][1] + (all[B][3] ? .14 : .3), B + 1 < all.length ? (all[B][1] + all[B + 1][0]) / 2 : buf.duration);
    await speak(buf, a, b, all.slice(A, B + 1).map((c, k) => [c[0], c[1], c[2], c[3], A + k, W[n][A + k]]), 'Your host', onCue);
    const r = all[B][3]; if (r) { crowd(r); await wait(HOLD[r] * 1000); } else if (j + 1 < use.length) await wait(180); i = j + 1;
  }
  if (last) await wait(last); if (muWant) glide(musicG, muBed, .8);
}
let muBed = .3;
const TRIM = { hello: [.48, 2.4], memory: [.15, 36.95], song: [.18, 9.8], message: [.14, 105.05] };
/* run something when a certain word of a host line is spoken */
const onWord = (n, i, w, f) => { const t = tok; setTimeout(() => t === tok && f(), reel((W[n][i][w] - W[n][i][0]) * 1000)); };
/* Youssef; resolves false when that recording was not made */
async function youssef(k, clean) {
  const v = SHOW.notes[k]; if (!v) return false; const buf = await keep(load(v).catch(() => null)); if (!buf) return false;
  hush(); body.classList.add('you'); who.textContent = 'Youssef'; cap.classList.add('on'); to(S, { tint: TINT.you }, 600); if (clean) { glide(radioG, 0, .5); glide(cleanG, 1.15, .5); } if (muWant) glide(musicG, muBed * .4, .4);
  const [x, y] = TRIM[k] || [0, buf.duration]; await speak(buf, x, Math.min(y, buf.duration), [], 'Youssef'); hush(); if (clean) { glide(radioG, .78, .5); glide(cleanG, .22, .5); } if (muWant) glide(musicG, muBed, .8); await wait(350); body.classList.remove('you'); return true;
}
Scene.ticks.push(dt => { let l = 0; if (an && ctx.state === 'running') { an.getByteTimeDomainData(bins); let s = 0; for (const b of bins) s += (b - 128) ** 2; l = Math.min(1, Math.sqrt(s / bins.length) / 128 * 5.2); } S.level += ((talking ? l : 0) - S.level) * (l > S.level ? .45 : .14); });

/* ---------- small helpers ---------- */
const hint = $('#hint'), help = $('#help'), props = $('#props');
function tell(t, sub = '') { hint.textContent = t; if (sub) { const s = document.createElement('small'); s.textContent = sub; hint.append(s); } hint.classList.add('on'); }
const untell = () => hint.classList.remove('on');
const el = (cls, html = '', tag = 'div') => { const d = document.createElement(tag); d.className = cls; d.innerHTML = html; return d; };
const press = b => keep(new Promise(r => b.addEventListener('click', () => { fx('clunk', { v: .5 }); r(); }, { once: true })));
const cam1 = (v, ms) => to(cam, v, ms, p => p < .5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2);
function clear() { props.replaceChildren(); hush(); untell(); help.classList.remove('on'); }
async function button(label, y = null) { const b = el('btn foot', '', 'button'); b.textContent = label; b.style.bottom = y ?? 'max(26px,4vh)'; hush(); props.append(b); await press(b); b.remove(); }
const time = z => new Intl.DateTimeFormat('en-GB', { timeZone: z, hour: '2-digit', minute: '2-digit' }).format(new Date()), year = z => +new Intl.DateTimeFormat('en-GB', { timeZone: z, year: 'numeric' }).format(new Date());
const HER = 'Asia/Kuwait', HIS = 'Africa/Cairo';

/* ---------- the radio ---------- */
const panel = $('#panel'), big = $('#big'), knobV = $('#vol'), scale = $('#scale'), turn = $('#turn');
let F = 90.4, V = 0; const heard = new Set();
const X = f => (f - 87) / 22 * 668;
function drawScale() {
  let o = ''; for (let f = 88; f <= 108; f += 1) o += `<line x1="${X(f)}" x2="${X(f)}" y1="${f % 4 ? 98 : 88}" y2="118"/>` + (f % 4 ? '' : `<text x="${X(f)}" y="76">${f}</text>`);
  const next = STATIONS.find(s => !heard.has(s[1]))?.[1];
  for (const [f, id] of STATIONS) o += `<circle cx="${X(f)}" cy="142" r="7.5" class="${heard.has(id) ? 'done' : id === next ? 'next' : ''}"/>`;
  scale.innerHTML = o + `<text class="name" x="334" y="184">Nourah FM</text><line id="needle" y1="34" y2="172"/>`; needle();
}
function needle() { const n = $('#needle'); n.setAttribute('x1', X(F)); n.setAttribute('x2', X(F)); big.firstChild.style.transform = `rotate(${(F - 87) * 45}deg)`; big.setAttribute('aria-valuenow', F.toFixed(1)); }
Scene.onplace = () => { const [x, y, w, h] = Scene.placed('c'); panel.style.width = w + 'px'; panel.style.height = h + 'px'; panel.style.transform = `translate(${x}px,${y}px)`; };
function grab(k, on) {                                               // turn it like a real knob: follow the finger around the centre
  /* near the edge it follows the angle; a swipe straight across the middle still turns it */
  let p = null; k.addEventListener('pointerdown', e => { try { k.setPointerCapture(e.pointerId); } catch {} p = [e.clientX, e.clientY]; turn.classList.remove('on'); });
  k.addEventListener('pointermove', e => { if (!p) return; const r = k.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, R = r.width / 2, ax = p[0] - cx, ay = p[1] - cy, bx = e.clientX - cx, by = e.clientY - cy;
    let d = (Math.atan2(by, bx) - Math.atan2(ay, ax)) * 57.2958; if (d > 180) d -= 360; if (d < -180) d += 360; if (Math.min(Math.hypot(ax, ay), Math.hypot(bx, by)) < R * .5) d = (bx - ax - (by - ay)) / R * 60; p = [e.clientX, e.clientY]; if (d) on(Math.max(-90, Math.min(90, d))); });
  for (const n of ['pointerup', 'pointercancel']) k.addEventListener(n, () => { p = null; on(0); });
  k.addEventListener('wheel', e => { e.preventDefault(); on(-Math.sign(e.deltaY) * 6); }, { passive: false });
  k.addEventListener('keydown', e => { const d = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5 }[e.key]; if (d) { e.preventDefault(); on(d); } });
}
let onTune = null, onVol = null, notch = 0; grab(big, d => onTune?.(d)); grab(knobV, d => onVol?.(d));
const click = v => { fx('tick', { v, rate: .9 + Math.random() * .2 }); navigator.vibrate?.(3); };
function arrow(k, left) { turn.classList.toggle('left', !!left); Object.assign(turn.style, k === big ? { left: '48.8%', top: '64.4%', width: '50.4%' } : { left: '3.8%', top: '67.9%', width: '37%' }); turn.classList.add('on'); }
function setVol(v) { V = Math.min(1, Math.max(0, v)); knobV.firstChild.style.transform = `rotate(${-135 + V * 270}deg)`; knobV.setAttribute('aria-valuenow', V * 100 | 0); glide(vol, V * V * 1.05, .12); }

function volumeStep() {
  return keep(new Promise(done => { let was = 0, idle; const nag = () => { clearTimeout(idle); idle = setTimeout(() => { help.textContent = 'Turn it up for me'; help.classList.add('on'); help.onclick = () => { const iv = setInterval(() => { onVol?.(6); if (V >= .8) clearInterval(iv); }, 30); }; }, 9000); }; nag();
    knobV.classList.add('live'); arrow(knobV);
    onVol = d => { if (V === 0 && d > 0) { fx('switch', { v: 1 }); to(S, { power: 1 }, 1400); navigator.vibrate?.(12); } setVol(V + d / 270); if (Math.abs(V - was) > .045) { was = V; click(.35); } S.exp = Math.max(S.exp, .5 + V * .55);
      if (V > .3) tell('A little more'); if (d === 0) nag(); if (V >= .6) { clearTimeout(idle); help.classList.remove('on'); onVol = d => setVol(V + d / 270); turn.classList.remove('on'); done(); } }; }));
}
/* searching for a signal: resolves with the station she lands on */
function tune(target) {
  return keep(new Promise(done => {
    let vel = 0, idle, auto = 0, locked = false; big.classList.add('live'); amb('hiss', .3, .3); music('m40', 0);
    const GOAL = STATIONS.find(s => s[1] === target), quiet = () => { clearTimeout(idle); idle = setTimeout(() => { if (locked) return; help.textContent = 'Tune it for me'; help.classList.add('on'); help.onclick = () => { help.classList.remove('on'); turn.classList.remove('on'); auto = 1; }; }, 9000); }; quiet();
    const feel = () => { const [f, id] = STATIONS.reduce((a, b) => Math.abs(b[0] - F) < Math.abs(a[0] - F) ? b : a), d = Math.abs(f - F);
      amb('hiss', Math.min(.34, .02 + d * .34), .05); amb('whistle', d < 1.5 && d > .1 ? .15 * Math.sin(Math.min(1, d / 1.5) * Math.PI) : 0, .06); if (loops.whistle?.src) loops.whistle.src.playbackRate.value = .55 + d * .7; glide(musicG, Math.max(0, .3 - Math.abs(F - 99.4) * .26), .05); return [f, id, d]; };
    const land = (f, id) => { locked = true; clearTimeout(idle); help.classList.remove('on'); turn.classList.remove('on'); onTune = null; Scene.ticks.splice(Scene.ticks.indexOf(step), 1); big.classList.remove('live'); F = f; needle(); fx('clunk', { v: .9 }); navigator.vibrate?.([14, 30, 14]); amb('whistle', 0, .05); amb('hiss', .035, .25); music(null, 0, { fade: .2 }); done(id); };
    let still = 0, pull = null; const step = dt => { if (locked) return; if (auto || pull) { const goal = pull || GOAL, d = goal[0] - F; F += Math.sign(d) * Math.min(Math.abs(d), dt * 4.2); if (Math.abs(F - notch) > .25) { notch = F; click(.25); } needle(); const r = feel(); if (Math.abs(d) < .02) land(goal[0], goal[1]); return; } const r = feel(); still = r[2] < .24 ? still + dt : 0; if (still > .34 && !(r[1] === lastStation && !moved) && (heard.size || r[1] === target)) land(r[0], r[1]); };
    let moved = 0; Scene.ticks.push(step);
    onTune = d => { quiet(); if (!d) { const s = STATIONS.find(s => Math.abs(s[0] - F) < 1.3 && (heard.size || s[1] === target) && !(s[1] === lastStation && !moved)); if (s) pull = s; return; } pull = null; moved += Math.abs(d); auto = 0; const near = STATIONS.some(s => Math.abs(s[0] - F) < .3); F = Math.min(108.9, Math.max(87, F + d / 45 * (near ? .55 : 1))); if (Math.abs(F - notch) > .25) { notch = F; click(.3); } needle(); };
    if (lastStation) { const s = STATIONS.find(s => s[1] === lastStation); F = s[0] + .3; needle(); }
  }));
}
let lastStation = '';

/* ---------- the evening begins ---------- */
async function intro() {
  $('#door').classList.add('off'); const T0 = tok; to(S, { exp: .5, win: .12, fire: .04 }, 1100);
  await wait(900); setVol(.62);
  loop('rain', 'a/rain.mp3', 0, 1); loop('fire1', 'a/fire1.mp3', 0, -1); loop('fire2', 'a/fire2.mp3', 0, -1); loop('hiss', 'a/hiss.mp3'); loop('whistle', 'a/whistle.mp3');
  fx('match', { v: .8, pan: -1, bus: vol }); await wait(900); to(S, { fire: 1, exp: 1 }, 3200); amb('fire1', .95, 2.5); amb('fire2', .1, 3); tell('There is a fire on your left.'); await wait(3800);
  untell(); await wait(500); to(S, { win: 1 }, 3000); amb('rain', .95, 2.5); fx('thunder', { v: .5, pan: .7, bus: vol }); tell('And rain on your right.'); await wait(3900);
  untell(); pan('rain', .3, 4); pan('fire1', -.55, 4); pan('fire2', -.5, 4); amb('fire1', .55, 3); await wait(1100);
  tell('And someone left a radio on.', 'Or they tried to.'); cam1({ s: .12 }, 2600); await wait(2700); untell(); await cam1({ s: 2 }, 3600); if (T0 !== tok) return;
  setVol(0); amb('rain', .5, 1); panel.classList.add('on'); drawScale(); tell('Turn the volume up.', 'Drag the small knob around, like a real one.'); await volumeStep();
  tell('Perfect.'); await wait(1300); untell();
}
async function atDial() {
  if (FM.force) { const f = FM.force; FM.force = ''; clear(); return f; }
  clear(); $('#skip').classList.remove('on'); Object.assign(S, { party: 0 }); to(S, { blur: 0, beam: 0, dim: 1, rain: 1 }, 700); amb('rain', .4, 1); amb('fire1', .4, 1); amb('hiss', .2, .4);
  if (cam.s < 2) await cam1({ s: 2, z: 1 }, 1900); drawScale(); panel.classList.add('on');
  const next = STATIONS.find(s => !heard.has(s[1])) || STATIONS[0]; tell(`Tune to ${next[0].toFixed(1)}`, heard.size ? '' : 'Turn the big knob until the red line finds the signal.'); if (heard.size < 2) arrow(big, next[0] < F);
  const id = await tune(next[1]); untell(); return id;
}
async function onAir(z = 1) { panel.classList.remove('on'); to(S, { beam: 1 }, 1200); amb('rain', .3, 1.5); amb('fire1', .28, 1.5); amb('hiss', .03, 1); await cam1({ s: 1, z }, 2000); await keep(Promise.race([ready, new Promise(r => setTimeout(r, 15000))])); $('#skip').classList.add('on'); }

/* ---------- stations ---------- */
let ready = Promise.resolve(); const N = SHOW.notes, HV = (...n) => n.map(x => `a/h${x}.mp3`);
const NEED = { news: HV('13', '01', '02'), guest: [...HV('03', '14', '15', '04', '16', '17'), N.hello, N.memory, N.argue], wrapped: HV('05', '06', '07', '08', '09'), photos: [...HV('18', '19', '10'), N.song], midnight: [...HV('20', '11', '21', '12'), N.message, 'a/roar.mp3', 'a/bell.mp3', 'a/fw_a.mp3', 'a/fw_b.mp3', 'a/fw_c.mp3', 'a/fw_d.mp3'] };
const prepare = id => { ready = Promise.all(NEED[id].filter(Boolean).map(f => load(f).catch(() => {}))); };
const Y = v => { const r = Scene.placed('b'); return r[1] + v * r[3]; };
function receipt() {                                                 // paper climbs out of the back of the radio
  const slot = el('slot'), p = el('receipt'); slot.style.height = Y(.557) + 'px'; slot.append(p); props.append(slot); const hs = []; p.style.transform = 'translateY(100%)';
  return { p, add(html, cls = '') { const before = p.offsetHeight, d = el(cls, html); p.append(d); const first = !hs.length, add = first ? p.offsetHeight : p.offsetHeight - before; hs.push(d); p.style.transition = 'none'; p.style.transform = `translateY(${add}px)`; void p.offsetHeight; p.style.transition = ''; p.style.transform = ''; for (let i = 0; i < 5; i++) fx('tick', { v: .3, at: i * .06, rate: 1.7 }); return d; } };
}
const SHOWS = {
  async news() {
    muBed = .34; music('m526', .5); crowd('roar'); await onAir(); await wait(500); await say('13'); crowd('roar'); fx('fanfare', { v: .35, bus: crowdBus, max: 3.4 }); await wait(3900); await say('01', { only: [0, 1, 2, 3, 4] });
    music(null, 0, { fade: 1 }); fx('sting', { v: .8, bus: crowdBus }); await wait(1300); let n;
    await say('02', { onCue(i) { if (i !== 1) return; fx('newsflip', { v: .7 }); n = el('news paper', `<h2>The Nourah Times</h2><div class="date"><span>31 December 2026</span><span>Late night edition</span></div><h3>${year(HER) > 2026 ? "She's in 2027. He's still in 2026." : 'Nourah to reach 2027 first. Youssef to follow.'}</h3><div class="cols"><div><img alt="Nourah and Youssef" src="${SHOW.best}"><small>The couple, before time separated them.</small></div><div><b>Nourah's time</b><span class="t" id="c1"></span><b>Youssef's time</b><span class="t" id="c2"></span><p style="margin-top:7px">Scientists confirm she was right before anyone asked the question.</p></div></div>`); props.append(n); const f = () => { if (!n.isConnected) return; $('#c1').textContent = time(HER); $('#c2').textContent = time(HIS); setTimeout(f, 5000); }; f(); } });
    crowd('applause'); await wait(2600);
  },
  async guest() {
    muBed = .16; music('m644', .16); await onAir(1.03); await say('03', { only: [0] }); const hello = !!SHOW.notes.hello;
    await say('14', { only: hello ? [0, 1, 2, 3, 4, 5] : [0, 1, 2, 3, 4] }); if (hello && await youssef('hello')) { crowd('aww'); await wait(1500); await say('15'); }
    await say('03', { only: [2, 3, 4, 5] }); music(null, 0, { fade: 2 }); to(S, { dim: .82 }, 1500); cam1({ z: 1.09, fy: .6 }, 16000);
    if (await youssef('memory')) { crowd('aww'); await wait(1300); crowd('clap'); await wait(1900); } to(S, { dim: 1 }, 1200); cam1({ z: 1.03 }, 2500);
    await say('04', { only: [0, 1, 2] });
    if (SHOW.notes.argue) { await say('16'); await youssef('argue'); crowd('laugh4'); await wait(2300); await say('17'); } else await say('04', { only: [3, 4] });
    crowd('clap'); await wait(1900);
  },
  async wrapped() {
    fx('win', { v: .5, bus: crowdBus }); await onAir(); let r = receipt(); r.add('Nourah Wrapped', 'h'); r.add('Official 2026 results', 'c');
    await say('05', { onCue(i) { if (i === 1) r.add('<span>Arguments</span><b>too many</b>', 'r'); if (i === 2) onWord('05', 2, 2, () => { r.add('<b class="huge red">99.99%</b>', 'c'); r.add('started by Nourah', 'c'); }); if (i === 3) onWord('05', 3, 2, () => r.add('<span>Under investigation</span><b>0.01%</b>', 'r')); } });
    await button('Demand a recount'); const d = fx('drumroll', { bus: crowdBus, v: .8 }); r.add('<span>Recounting</span><b>. . .</b>', 'r'); await wait(1900); d.stop();
    await say('06', { onCue(i) { if (i === 1) { r.add('<b class="huge red">100.01%</b>', 'c'); fx('rimshot', { v: .7, bus: crowdBus, at: .72 / FM.fast }); } if (i === 2) { r.add('<span>Times Youssef was right</span><b>1</b>', 'r'); r.add('<span>Times he apologized for it</span><b>1</b>'); } } });
    await button('Fine'); clear();

    const m = el('meter', `<svg viewBox="0 0 300 214" role="img" aria-label="Danger meter"><defs><radialGradient id="mg" cx=".5" cy=".15" r=".95"><stop offset="0" stop-color="#ffdf94"/><stop offset=".6" stop-color="#f6a63c"/><stop offset="1" stop-color="#b8590f"/></radialGradient></defs><rect width="300" height="214" rx="17" fill="#1d0e06"/><rect x="9" y="9" width="282" height="196" rx="10" fill="url(#mg)"/><g fill="none" stroke-width="7"><path stroke="#3b1602" d="M55 88A118 118 0 0 1 187 46"/><path stroke="#c5240c" stroke-width="13" d="M187 46A118 118 0 0 1 245 88"/></g><text x="46" y="110">Safe</text><text x="124" y="34">Careful</text><text x="257" y="112" style="fill:#8d1204">Run</text><text x="150" y="197" style="font-size:18px">Danger level</text><path id="hand" d="M148 158L150 46L152 158Z" fill="#170802"/><circle cx="150" cy="160" r="12" fill="#170802"/></svg><p class="said"></p><div class="row"></div>`); props.append(m);
    await say('07'); hush(); const L = [['ok', -8, 'She said "ok" with no emoji. Stay alert.', 'ouch'], ["I'm fine", 33, 'She is not fine. Cancel your plans.', 'laugh4'], ['do whatever you want', 57, 'Do NOT do whatever you want.', 'laugh2']], seen = new Set(), t = tok;
    await keep(new Promise(done => m.querySelector('.row').append(...L.map(([w, a, s, c]) => { const b = el('btn', '', 'button'); b.textContent = `"${w}"`; b.onclick = () => { if (t !== tok) return; $('#hand').style.transform = `rotate(${a}deg)`; m.querySelector('.said').textContent = s; crowd(c); navigator.vibrate?.(a > 0 ? [40, 40, 90] : 20); S.flash = a > 40 ? [1, .1, .05] : S.flash; seen.add(w); if (seen.size === 3) setTimeout(done, reel(3400)); }; return b; }))));
    clear(); await wait(300);

    r = receipt(); r.add('Your calls', 'h'); const C = { 2: ['Staring at ceilings', 25], 3: ['"Can you hear me?"', 15], 4: ['Saying goodnight', 10] };
    await say('08', { only: [0, 2, 3, 4], onCue(i) { if (C[i]) r.add(`<span>${C[i][0]}</span><b>${C[i][1]}%</b>`, i === 2 ? 'r' : ''); } }); hush();
    r.add('<span>And the other half</span><b>. . .</b>', 'r'); const roll = fx('drumroll', { bus: crowdBus, v: .8 }); await wait(1900); roll.stop();
    r.add('<b class="huge red">50%</b>', 'c'); r.add('arguing about dumb things', 'c'); fx('rimshot', { v: .7, bus: crowdBus }); crowd('laugh4'); await wait(3400); r.add('Would call again', 'c r'); await wait(2000); clear();

    const q = el('duel', '<h2>Who loves the other more?</h2><button class="btn" id="yes" style="left:5%;top:42%">Nourah</button><button class="btn" id="no" style="left:calc(95% - 116px);top:42%">Youssef</button><p></p>'); props.append(q);
    const no = $('#no'), yes = $('#yes'), note = q.querySelector('p'); let k = 0, ran = 0; const lines = ['Oops.', 'Technical issue.', 'So close.', 'That button is shy.', 'Try the other one.', 'It has a flight to catch.', 'Still no.', 'Nourah, there are two buttons.', 'It can do this all night.', 'The other one is right there.'];
    const picked = keep(new Promise(done => { yes.onclick = () => { if (performance.now() - ran > 450) done(); };
      /* Youssef never gets caught, and never stops on or near the other button */
      const dodge = e => { e.preventDefault(); ran = performance.now(); note.textContent = lines[k++ % lines.length]; fx('tick', { v: .8, rate: .6 + (k % 7) * .1 }); if (k === 2 || k === 4) crowd('laugh1'); else if (k > 4 && k % 5 === 1) crowd('laugh2');
        const bw = no.offsetWidth, bh = no.offsetHeight, w = q.clientWidth - bw, h = q.clientHeight - bh - 40, top = q.querySelector('h2').offsetHeight + 14, G = 26; let best = null, far = -1;
        for (let n = 0; n < 80; n++) { const x = Math.random() * w, y = top + Math.random() * Math.max(0, h - top); if (x < yes.offsetLeft + yes.offsetWidth + G && x + bw + G > yes.offsetLeft && y < yes.offsetTop + yes.offsetHeight + G && y + bh + G > yes.offsetTop) continue; const d = Math.hypot(x - no.offsetLeft, y - no.offsetTop); if (d > far) { far = d; best = [x, y]; } if (d > 120 && n > 3) { best = [x, y]; break; } }
        if (best) { no.style.left = best[0] + 'px'; no.style.top = best[1] + 'px'; } };
      no.addEventListener('pointerdown', dodge); no.addEventListener('click', e => { if (e.detail === 0) dodge(e); }); }));
    say('09'); await picked; tok = {}; stopVoice(); hush(); T = tok; note.textContent = 'The buttons were completely fair.'; q.querySelector('h2').textContent = 'Correct. Nourah loves Youssef more.'; no.remove(); yes.remove(); fx('win', { v: .7, bus: crowdBus }); crowd('roar'); fx('sparkle', { v: .6 }); await wait(4300);
  },
  async photos() {
    await onAir(); muBed = .55; to(S, { dim: .8 }, 2500);
    await say('18', { onCue(i) { if (i === 2) music(SHOW.song, .55, { fade: 3 }); } }); crowd('aww'); await wait(1900);
    if (SHOW.notes.song) { await say('19'); await youssef('song'); crowd('aww'); await wait(1500); }
    await say('10'); hush(); to(S, { blur: .75, dim: .55, beam: .3 }, 1200); to(musicVol, { v: .85 }, 1500); muBed = .85; glide(musicG, .85, 2);
    const reel = el('reel'); reel.tabIndex = 0; reel.setAttribute('role', 'group'); reel.setAttribute('aria-label', 'Photos');
    const card = ([f, pos, a, b], i) => { const p = el('pola', `<div><div class="face"><div class="im"><img alt="" draggable="false"></div><div class="hand"></div></div><div class="face back"><div class="hand"></div></div></div>`, 'button'); p.style.setProperty('--r', [-2.4, 1.8, -1.2, 2.6, -2, 1.4, -1.6][i % 7] + 'deg'); const im = p.querySelector('img'); im.src = f; im.alt = a; im.style.setProperty('--p', pos); const h = p.querySelectorAll('.hand'); h[0].textContent = a; h[1].textContent = b || ''; return p; };
    SHOW.photos.forEach((d, i) => { const p = card(d, i); p.onclick = () => { p.classList.toggle('flip'); fx('page', { v: .8 }); if (p.classList.contains('flip') && !p.dataset.l) { p.dataset.l = 1; crowd(d[4] || ['laugh1', 'laugh2', 'laugh3', 'laugh4'][i % 4]).fade(.6, .1); } }; reel.append(p); });
    const s = card(SHOW.cursed, 5); s.classList.add('secret'); s.querySelector('.back').remove(); s.querySelector('.im').append(el('seal', '<span><b>Top secret</b>Classified by Youssef.<br>Hold to open.</span>')); let shot = false;
    const open = () => { if (shot) return; shot = true; fx('shutter', { v: .8 }); setTimeout(() => crowd('aww'), 1500); s.classList.add('open'); const t = $('.foot:not(.btn)'); if (t) t.textContent = ''; }; let held; s.addEventListener('pointerdown', () => { held = setTimeout(open, 380); s.classList.add('press'); }); for (const e of ['pointerup', 'pointerleave', 'pointercancel']) s.addEventListener(e, () => { clearTimeout(held); s.classList.remove('press'); }); s.addEventListener('contextmenu', e => e.preventDefault()); s.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } }); reel.append(s);
    const eye = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && !e.target.dataset.d) { e.target.dataset.d = 1; e.target.querySelector('.face').classList.add('dev'); fx('page', { v: .35 }); } }), { root: reel, threshold: .6 }); reel.querySelectorAll('.pola').forEach(p => eye.observe(p));
    props.append(reel); reel.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); reel.scrollBy({ left: d * reel.firstChild.offsetWidth, behavior: 'smooth' }); } });
    const tip = el('foot', 'Tap to flip. Swipe for the next one.'); tip.style.cssText = 'bottom:max(92px,12.5vh);color:#ffe2b4;text-shadow:0 0 10px #000'; props.append(tip); new IntersectionObserver(es => { tip.textContent = es[0].isIntersecting ? 'Press and hold this one.' : 'Tap to flip. Swipe for the next one.'; if (shot && es[0].isIntersecting) tip.textContent = ''; }, { root: reel, threshold: .6 }).observe(s);
    await wait(6000); await button('Back to the radio'); reel.style.transition = 'opacity .6s'; reel.style.opacity = 0; tip.remove(); await wait(500);
  },
  async midnight() {
    if (STATIONS.some(s => s[1] !== 'midnight' && !heard.has(s[1]))) { await onAir(); await say('20'); return 'again'; }
    await onAir(); $('#skip').classList.remove('on'); amb('hiss', 0, 3); await say('11'); hush();
    to(S, { dim: .7, party: 0, beam: .55 }, 3500); amb('rain', .42, 3); amb('fire1', .4, 3); cam1({ z: 1.16, fx: .5, fy: .42 }, 60000); await wait(1800);
    muBed = .1; music('m711', .1, { fade: 5 }); await youssef('message', true); await wait(2200); hush(); music(null, 0, { fade: 4 }); await wait(1400);
    to(S, { rain: 0 }, 5000); amb('rain', 0, 5); await wait(3800); await say('21'); hush(); cam1({ z: 1.32, fy: .14 }, 6500); to(S, { dim: .85 }, 3000); await wait(1200);
    /* ten seconds */
    const buf = await keep(load('a/h21.mp3')), src = ctx.createBufferSource(), t0 = ctx.currentTime + .05; src.buffer = buf; src.connect(voiceIn); src.playbackRate.value = FM.fast; src.start(t0, COUNT[0] - .1); voice = src; talking = true; const at = s => (s - COUNT[0] + .1) * 1000;
    blob('a/m599.mp3'); const c = $('#count');
    for (let i = 0; i < 10; i++) { await until(t0, at(COUNT[i])); fx('clunk', { v: .6, rate: .5 }); await keep(new Promise(r => setTimeout(r, lat() * 1000))); const b = document.createElement('b'); b.textContent = 10 - i; c.replaceChildren(b); if (i === 4) crowd('clap'); if (i === 7) crowd('cheer'); navigator.vibrate?.(20); }
    await until(t0, at(NEWYEAR)); c.replaceChildren(); words([0, 1, 'Happy New Year!'], 'Everyone'); sing(shown, 9); party(); crowd('roar'); fx('bell', { v: .5, bus: vol }); muBed = .5; music('m599', .5, { fade: .6 }); to(S, { dim: 1.08, party: 1 }, 600); cam1({ z: 1, fy: .5 }, 9000);
    await wait(3600); talking = false; fx('cheer', { bus: crowdBus }); await wait(5200); hush(); await wait(2500); S.party = 1; await say('12'); await wait(1600); hush(); heard.add('midnight');
    const a = year(HER), b = year(HIS), l = el('last'); l.innerHTML = `<small>${b >= 2027 ? 'You got to 2027 one hour before me.' : a > b ? "You're in 2027. I'm still in 2026." : 'You get to 2027 one hour before me.'}</small>${b >= 2027 ? 'You waited for me.' : 'Wait for me there.'}<small>See you on 6 January.<b>Youssef</b></small>`;  props.append(l);
    const k = el('ticket', `<header><svg viewBox="0 0 64 40" aria-hidden="true"><path d="M2 25C15 27 24 23 31 14C36 7 45 2 62 1C52 5 47 10 45 16C50 14 55 14 60 16C52 17 47 21 42 27C35 35 22 38 9 34C17 34 23 32 27 29C18 31 9 30 2 25Z"/></svg><b>Kuwait Airways<span lang="ar" dir="rtl">الخطوط الجوية الكويتية</span></b><em>Boarding pass</em></header>
  <div class="route"><p><b>KWI</b>Kuwait</p><i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22 12c0-.9-.8-1.6-1.8-1.6h-5.4L9.6 2H7.4l2.6 8.400H5L3.300 8H1.600l1 4-1 4h1.700L5 13.600h5L7.400 22h2.200l5.200-8.400h5.400c1 0 1.800-.7 1.800-1.600Z"/></svg></i><p><b>CAI</b>Cairo</p></div>
  <dl><div><dt>Passenger</dt><dd>Nourah</dd></div><div><dt>Date</dt><dd>6 Jan 2027</dd></div><div><dt>Flight</dt><dd>KU 2027</dd></div><div><dt>Seat</dt><dd>Next to him</dd></div><div><dt>Meeting you</dt><dd>Youssef</dd></div><div><dt>Hours apart</dt><dd>Zero</dd></div></dl>
  <footer><div class="cd"></div><s aria-hidden="true"></s></footer>`); props.append(k); fx('page', { v: .9 }); const tap = el('taps', 'Tap the sky for more fireworks'); props.append(tap); setTimeout(() => tap.remove(), 9000);
    const go = () => { if (!k.isConnected) return; const s = Math.floor((new Date(SHOW.arrival) - Date.now()) / 1000); k.querySelector('.cd').innerHTML = s <= 0 ? '<span style="margin:auto;font-size:22px;font-weight:600">No more counting. You\'re here.</span>' : [[s / 86400, 'days'], [s / 3600 % 24, 'hours'], [s / 60 % 60, 'minutes'], [s % 60, 'seconds']].map(([v, n]) => `<span><b>${Math.floor(v)}</b>${n}</span>`).join(''); setTimeout(go, 1000); }; go();
    props.style.pointerEvents = 'auto'; props.onpointerdown = e => { if (e.target.closest('.ticket')) return; const r = Scene.placed('b'), x = ((e.clientX - r[0]) / r[2] - .184) / .633, y = ((e.clientY - r[1]) / r[3] - .127) / .431 * 1.32; Scene.firework(Math.min(.92, Math.max(.08, x)), Math.min(.6, Math.max(.06, y)), .8); setTimeout(boom, 560); };
    drawScale(); await new Promise(() => {});
  }
};
const musicVol = { v: 0 };
const until = (t0, ms) => keep(new Promise(r => { const f = () => (ctx.currentTime - t0) * 1000 * FM.fast >= ms ? r() : setTimeout(f, 8); f(); }));
const boom = () => fx(['fw_a', 'fw_b', 'fw_c', 'fw_d'][Math.random() * 4 | 0], { v: .55 + Math.random() * .3, bus: vol, pan: Math.random() * 1.4 - .7, rate: .85 + Math.random() * .3 });
function party() { const t = tok; let n = 0, gone = 0, next = .9; for (let i = 0; i < 5; i++) Scene.firework(.12 + i * .19, .2 + (i % 2) * .2, 1.05, i * .16); setTimeout(boom, 620); setTimeout(boom, 980);
  const f = dt => { if (t !== tok) { Scene.ticks.splice(Scene.ticks.indexOf(f), 1); return; } gone += dt; if (gone < next || dt > .3) return; const calm = !!$('.last'); Scene.firework(undefined, calm ? .36 + Math.random() * .2 : undefined, calm ? .5 + Math.random() * .25 : undefined); if (!calm && Math.random() < .45) Scene.firework(undefined, undefined, undefined, .22); setTimeout(boom, 600); n++; next = gone + (calm ? 1.6 + Math.random() * 2 : .5 + Math.random() * .6); }; Scene.ticks.push(f); }
let T = tok;
function stopVoice() { try { voice?.stop(); } catch {} voice = null; talking = false; }

/* ---------- the whole evening ---------- */
const skip = el('quiet', 'Skip', 'button'); skip.id = 'skip'; skip.style.cssText = 'left:auto;right:8px;bottom:auto;top:max(6px,1vh);transform:none'; body.append(skip);
let leave = null; skip.onclick = () => leave?.();
async function evening() {
  for (;;) {
    tok = {}; const id = await atDial(); lastStation = id; tok = {}; prepare(id);
    const res = await new Promise(r => { leave = () => r('skip'); SHOWS[id]().then(r); });
    leave = null; tok = {}; stopVoice(); live.forEach(h => h.fade(0, .5)); music(null, 0, { fade: .8 }); glide(radioG, .78, .1); glide(cleanG, .22, .1); body.classList.remove('you'); cap.classList.remove('sky'); $('#count').replaceChildren();
    for (const f of NEED[id]) delete bufs[f]; if (res !== 'again') heard.add(id); clear();
  }
}
const enter = $('#enter');
Scene.start(img).then(() => { setVolQuiet(); enter.disabled = false; enter.textContent = "They're on"; to(S, { exp: .62, win: .4, fire: .3 }, 1800);
  ['match', 'thunder', 'rain', 'fire1', 'fire2', 'hiss', 'whistle', 'switch', 'tick', 'clunk'].forEach(f => blob(`a/${f}.mp3`).catch(() => {}));
}).catch(e => { console.error(e); enter.textContent = 'This browser can\'t show the room. Try Chrome or Safari.'; });
function setVolQuiet() { knobV.firstChild.style.transform = 'rotate(-135deg)'; drawScale(); }
enter.onclick = async () => { enter.disabled = true; audioOn();
  const need = ['roar', 'laugh1', 'laugh2', 'laugh3', 'laugh4', 'clap', 'applause', 'cheer', 'aww', 'ouch', 'drumroll', 'fanfare', 'sting', 'newsflip', 'page', 'win', 'rimshot', 'sparkle', 'shutter', 'clunk', 'tick']; setTimeout(() => { need.forEach(f => load(`a/${f}.mp3`).catch(() => {})); blob('a/m526.mp3'); blob('a/m40.mp3'); }, 300); setTimeout(() => { Object.keys(H).forEach(n => blob(`a/h${n}.mp3`).catch(() => {})); Object.values(SHOW.notes).forEach(n => n && blob(n).catch(() => {})); blob(SHOW.song).catch(() => {}); }, 5000);
  if (FM.force) { ['rain', 'fire1', 'fire2', 'hiss', 'whistle'].forEach(n => loop(n, `a/${n}.mp3`)); setVol(.8); $('#door').classList.add('off'); Object.assign(S, { exp: 1, win: 1, fire: 1, power: 1 }); } else await intro(); evening(); };
Object.assign(FM, { heard, S, cam, get F() { return F; }, skip: () => leave?.(), jump: id => { STATIONS.forEach(s => { if (s[1] === id) heard.delete(id); else heard.add(s[1]); }); } });
})();
