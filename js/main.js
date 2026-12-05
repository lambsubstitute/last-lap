import { RACES, PERKS, ENDING, RESULT_LINES } from './content.js';
import * as S from './sim.js';
import { render, TARGET } from './draw.js';

const $ = id => document.getElementById(id), g = $('c').getContext('2d'), KEY = 'lastLap.v1';
const clean = d => ({ medals: {}, best: {}, fails: {}, perk: 'roller', sound: true, ...(d && typeof d === 'object' ? d : {}) });
let save; try { save = clean(JSON.parse(localStorage.getItem(KEY))); } catch { save = clean(); }
if (!PERKS.some(p => p.id === save.perk)) save.perk = 'roller';   // older saves had other perks
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* private mode: play on without saving */ } };

let state = S.createRace(RACES[0]), mode = 'menu', acc = 0, last = 0, W, H, D = 1, flash = '', flashT = 0, gun = false, tries = 0, wasBonk = false, legNow = 0;
const view = { time: 0, phase: 0 };
const MEDAL = { 1: '<span class="badge b1">1ST</span>', 2: '<span class="badge b2">2ND</span>', 3: '<span class="badge b3">3RD</span>' };
const ord = n => n + (['th', 'st', 'nd', 'rd'][n] ?? 'th');

let ac;
function beep(f, d = .05, vol = .05, type = 'square') {
  if (!save.sound) return;
  try {
    ac ??= new AudioContext(); if (ac.state === 'suspended') ac.resume();
    const o = ac.createOscillator(), v = ac.createGain(); o.type = type; o.frequency.value = f;
    v.gain.setValueAtTime(vol, ac.currentTime); v.gain.exponentialRampToValueAtTime(.0001, ac.currentTime + d);
    o.connect(v).connect(ac.destination); o.start(); o.stop(ac.currentTime + d);
  } catch { /* no audio: the game is fine without it */ }
}
function say(t, sec = 1) { flash = t; flashT = sec; }

function show(html, handlers = {}) {
  $('screen').innerHTML = `<div class="card">${html}</div>`; $('screen').hidden = false; $('screen').scrollTop = 0;
  $('quit').hidden = $('pads').hidden = true; flash = ''; mode = 'menu';
  for (const [id, fn] of Object.entries(handlers)) $(id).onclick = fn;
}
function title() {
  state = S.createRace(RACES.at(-1));
  show(`<h1>LAST<br><span class="gold">LAP</span></h1><p><b>From Saturday parkrun to the GB tri suit.</b></p>
    <p class="dim">Tap left and right in a steady rhythm to run, swim and ride.<br>Save some energy. Jump what gets in the way.</p>
    <button class="btn" id="go">Lace up</button><button class="btn alt" id="snd"></button><p class="dim">${ENDING.sign}</p>`,
    { go: ladder, snd: () => { save.sound = !save.sound; store(); label(); } });
  const label = () => { $('snd').textContent = `Sound: ${save.sound ? 'on' : 'off'}`; }; label();
}
const open = i => i === 0 || !!save.medals[RACES[i - 1].id];
function ladder() {
  const done = !!save.medals[RACES.at(-1).id];
  show(`<h2>The ladder</h2><p class="dim">Finish in the top three to unlock the next race.</p>
    ${RACES.map((r, i) => `<button class="race" id="r${i}" ${open(i) ? '' : 'disabled'}>${MEDAL[save.medals[r.id]] ?? (open(i) ? '<span class="badge go">GO</span>' : '<span class="badge">LOCK</span>')}<b>${r.name}<small>${r.tag}${save.best[r.id] ? ` · Best ${S.fmtTime(save.best[r.id])}` : ''}</small></b></button>`).join('')}
    ${done ? '<button class="btn" id="end">See the ending</button>' : ''}<button class="btn alt" id="back">Back</button>`,
    { back: title, ...(done ? { end: ending } : {}), ...Object.fromEntries(RACES.map((_, i) => [`r${i}`, () => brief(i)])) });
}
function brief(i) {
  const r = RACES[i];
  show(`<h2>${r.name}</h2><p class="gold">${r.tag}</p><p>${r.blurb}</p><p class="dim"><i>${r.quip}</i></p>
    <p><b>Pick one thing to bring</b></p><div class="perks">${PERKS.map(p => `<button id="${p.id}" aria-pressed="${save.perk === p.id}">${p.name}<small>${p.text}</small></button>`).join('')}</div>
    <p class="dim">Left and right: the arrow keys, A and D, or the two big buttons.<br>Jump: Space or the red button.</p>
    <button class="btn" id="go">To the start line</button><button class="btn alt" id="back">Back</button>`,
    { go: () => start(i), back: ladder, ...Object.fromEntries(PERKS.map(p => [p.id, () => { save.perk = p.id; store(); PERKS.forEach(q => $(q.id).setAttribute('aria-pressed', q.id === p.id)); }])) });
}
function start(i) {
  const r = RACES[i];
  state = S.createRace(r, { perk: save.perk, help: Math.min(3, Math.floor((save.fails[r.id] ?? 0) / 2)), seed: (Date.now() % 9999) + ++tries });
  state.index = i; gun = wasBonk = false; legNow = 0; acc = 0; view.phase = 0; mode = 'race';
  $('screen').hidden = true; $('quit').hidden = $('pads').hidden = false;
  document.activeElement?.blur();
  say('On your marks', 1.5); beep(330, .15);
}
function finish() {
  const r = state.race, i = state.index, pl = S.place(state), time = state.me.finish === null ? null : S.shownTime(r, state.me.finish);
  if (time === null) { show('<h2>Race closed</h2><p>The marshals have gone home for tea. Have another go.</p><button class="btn" id="go">Try again</button><button class="btn alt" id="back">The ladder</button>', { go: () => brief(i), back: ladder }); return; }
  const pb = !save.best[r.id] || time < save.best[r.id], medal = pl <= 3 ? pl : 0, first = medal && !save.medals[r.id];
  if (pb) save.best[r.id] = time;
  if (medal) { save.medals[r.id] = Math.min(medal, save.medals[r.id] || 9); save.fails[r.id] = 0; }
  else save.fails[r.id] = (save.fails[r.id] ?? 0) + 1;
  store();
  // rivals still running get an estimated time from where they are now
  const rows = [...state.rivals.map(x => ({ n: x.name, t: x.finish ?? Math.max(state.t, state.t + (state.len - x.x) / Math.max(3, x.v)) })), { n: 'Daniel', t: state.me.finish, me: true }].sort((a, b) => a.t - b.t);
  const lines = RESULT_LINES[medal], final = i === RACES.length - 1;
  show(`<h2>${medal ? MEDAL[medal] + ' ' : ''}${ord(pl)} place</h2><p>${lines[tries % lines.length]}</p>${pb ? '<p class="gold"><b>New personal best!</b></p>' : ''}
    <table>${rows.map((x, j) => `<tr class="${x.me ? 'me' : ''}"><td>${j + 1}</td><td>${x.n}</td><td>${S.fmtTime(S.shownTime(r, x.t))}</td></tr>`).join('')}</table>
    ${first && !final ? `<p class="gold">Unlocked: ${RACES[i + 1].name}</p>` : ''}${!medal ? '<p class="dim">Top three moves you up. Keep the needle in the green, save some puff for the end, and jump in good time.</p>' : ''}
    <button class="btn" id="go">${medal ? (final ? 'To the podium' : 'Next race') : 'Try again'}</button><button class="btn alt" id="back">The ladder</button>`,
    { go: () => medal ? (final ? ending() : brief(i + 1)) : brief(i), back: ladder });
  beep(medal ? 880 : 220, .4, .08, 'triangle');
}
function ending() {
  show(`<p style="font-size:28px;margin:0 0 8px">${MEDAL[save.medals[RACES.at(-1).id]] ?? ''}</p><h2>${ENDING.title}</h2><p>${ENDING.text}</p>
    <table>${RACES.map(r => `<tr><td>${MEDAL[save.medals[r.id]] ?? ''}</td><td>${r.name}</td><td>${save.best[r.id] ? S.fmtTime(save.best[r.id]) : ''}</td></tr>`).join('')}</table>
    <p class="gold"><b>${ENDING.sign}</b></p><button class="btn" id="back">Run again</button>`, { back: ladder });
}

function foot(f) {
  if (mode !== 'race') return;
  const r = S.tap(state, f);
  if (r === 'step') beep(f === 'L' ? 95 : 115, .05, .07, 'triangle');
  if (r === 'stumble') say('Other foot!', .5);
  if (r === 'false') { say('False start! Short wait', 1.2); beep(150, .3); }
}
function doJump() {
  if (mode !== 'race') return;
  const r = S.jump(state);
  if (r === 'dive') { say('Great dive!', .9); beep(700, .15, .07, 'triangle'); }
  if (r === 'jump') beep(420, .12, .06, 'triangle');
}
addEventListener('keydown', e => {
  if (mode !== 'race' || e.metaKey || e.ctrlKey || e.altKey) return;
  const k = e.code;
  if (['ArrowLeft', 'ArrowRight', 'Space', 'KeyA', 'KeyD'].includes(k)) e.preventDefault();
  if (e.repeat) return;
  if (k === 'ArrowLeft' || k === 'KeyA') foot('L');
  if (k === 'ArrowRight' || k === 'KeyD') foot('R');
  if (k === 'Space') doJump();
  if (k === 'Escape') ladder();
});
for (const [id, fn] of [['L', () => foot('L')], ['R', () => foot('R')], ['jump', doJump]]) {
  const b = $(id);
  b.addEventListener('pointerdown', e => { e.preventDefault(); b.classList.add('on'); fn(); });
  for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(ev, () => b.classList.remove('on'));
}
$('quit').onclick = ladder;
addEventListener('contextmenu', e => e.preventDefault());

function resize() {
  D = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight;
  $('c').width = Math.round(W * D); $('c').height = Math.round(H * D);
}
addEventListener('resize', resize); resize();

function hud() {   // the rest of the HUD is drawn on the canvas, in draw.js
  const { me } = state, sport = S.legAt(state.race, me.x).sport;
  $('jlabel').textContent = sport === 'swim' ? 'DIVE' : sport === 'bike' ? 'HOP' : 'JUMP';
  $('jump').disabled = sport === 'swim' && (me.dived || state.t > .6) || me.finish !== null;
}
function frame(now) {
  const dt = Math.min(.1, (now - last) / 1000 || 0); last = now; view.time += dt;
  if (mode === 'race') {
    acc += dt;
    while (acc >= S.DT) {
      acc -= S.DT; S.step(state); view.phase += state.me.v * S.DT * 1.45;
      for (const e of state.events ?? []) {
        if (e === 'trip') { say('Trip! Jump sooner', .9); beep(110, .25, .08); }
        if (e === 'cleared') beep(880, .06, .04, 'triangle');
        if (e === 'draftWarn') say('Pass or drop back!', 1.2);
        if (e === 'penalty') { say('Drafting penalty!', 1.4); beep(150, .4, .08); }
      }
      const li = S.legAt(state.race, state.me.x).i;
      if (li !== legNow) { legNow = li; say(li === 1 ? 'T1 · on the bike!' : 'T2 · run!', 1.3); beep(660, .2, .06, 'triangle'); }
      if (!gun && state.t > -1.2 && state.t < -1.1 && flash !== 'Set') say('Set', 1.2);
      if (!gun && state.t >= 0) { gun = true; say('GO!', .8); beep(1200, .2, .12, 'sawtooth'); }
    }
    if (state.me.bonk && !wasBonk) say('Out of puff!', 1);
    wasBonk = state.me.bonk;
    if (state.me.finish !== null && flashT <= 0) say(`${ord(S.place(state))}!`, 3);
    hud();
    if (state.over) finish();
  } else { state.me.x = (state.me.x + dt * 5) % (state.len * .9); state.me.v = 6; view.phase += dt * 7; }
  flashT -= dt;
  const shown = flashT > 0 ? flash : '';
  if ($('msg').textContent !== shown) $('msg').textContent = shown;   // for screen readers
  const quitW = mode === 'race' ? $('quit').getBoundingClientRect().width + 12 : 0;
  const px = Math.max(1, Math.round(Math.min(W * D, H * D) / TARGET));
  render(g, $('c').width, $('c').height, state, view, { racing: mode === 'race', flash: shown, reserve: quitW * D / px });
  requestAnimationFrame(frame);
}
// testing helper: peek at the race, or unlock the ladder
window.__lap = { get state() { return state; }, start, foot, jump: doJump, unlock() { RACES.forEach(r => { save.medals[r.id] ??= 3; }); store(); ladder(); } };
title(); requestAnimationFrame(frame);
