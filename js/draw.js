// All the canvas art. Nothing here changes the race.
import { DANIEL_LOOK } from './content.js';

export const M = 46;               // pixels per game metre at scale 1

const SCENES = {
  park:    { sky: ['#8fd0f0', '#e4f6ff'], far: '#7fb98a', near: '#5d9e62', ground: '#c9ad7f', edge: '#6fae5d', trees: true },
  mud:     { sky: ['#8d9db0', '#d3d8da'], far: '#7d8d6c', near: '#5f7348', ground: '#8a7148', edge: '#5f7a43', trees: true },
  road:    { sky: ['#9dc3dd', '#eef3f4'], far: '#9aa7b8', near: '#7d8798', ground: '#5c626b', edge: '#b9b3a4', houses: true },
  track:   { sky: ['#f2b880', '#fde8c8'], far: '#8c9f86', near: '#5c7f62', ground: '#c2553b', edge: '#4f8a52', lanes: true, crowd: 2 },
  stadium: { sky: ['#1b2450', '#5a4b86'], far: '#2a2f55', near: '#333a6b', ground: '#b8432f', edge: '#2f6f48', lanes: true, crowd: 6, lights: true },
};
const hash = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };

// o: {x, y, size, phase, speed, shirt, gb, hair, skin, grey, tired, kick}
export function runner(g, o) {
  const s = o.size, run = Math.min(1, o.speed / 6), sw = Math.sin(o.phase), A = 0.95 * run + 0.06;
  g.save(); g.translate(o.x, o.y); g.lineCap = 'round'; g.lineJoin = 'round';
  g.fillStyle = '#0003'; g.beginPath(); g.ellipse(0, 1, s * .3, s * .05, 0, 0, 7); g.fill();
  g.translate(0, -Math.abs(Math.cos(o.phase)) * s * .05 * run);
  const lean = (o.kick ? .26 : .12) * run + (o.tired ? .2 : 0);
  const hip = [0, -s * .5], neck = [Math.sin(lean) * s * .34, -s * .5 - Math.cos(lean) * s * .34];
  const limb = (from, a, b, l1, l2, w, col, end) => {
    const k = [from[0] + Math.sin(a) * l1, from[1] + Math.cos(a) * l1], f = [k[0] + Math.sin(b) * l2, k[1] + Math.cos(b) * l2];
    g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(...from); g.lineTo(...k); g.lineTo(...f); g.stroke();
    if (end) { g.strokeStyle = end; g.lineWidth = w * 1.15; g.beginPath(); g.moveTo(f[0] - s * .02, f[1]); g.lineTo(f[0] + s * .08, f[1]); g.stroke(); }
  };
  const leg = d => { const a = sw * d * A, bend = run * (0.35 + 0.75 * Math.max(0, Math.cos(o.phase) * d)); limb(hip, a, a - bend, s * .25, s * .25, s * .085, o.skin, o.shoe || '#ffe14d'); };
  const arm = d => { const a = -sw * d * A * .9; limb([neck[0], neck[1] + s * .03], a, a + 1.3 * run + .1, s * .16, s * .15, s * .06, o.skin); };
  leg(-1); arm(-1);
  g.strokeStyle = o.shirt; g.lineWidth = s * .2; g.beginPath(); g.moveTo(hip[0], hip[1] - s * .06); g.lineTo(neck[0], neck[1] + s * .06); g.stroke();
  if (o.gb) {                      // plain red, white and blue vest, no official badge
    const mid = [(hip[0] + neck[0]) / 2, (hip[1] + neck[1]) / 2 - s * .01];
    g.lineCap = 'butt';
    for (const [col, w, dy] of [['#fff', .045, -.02], ['#d8342b', .04, .02]]) { g.strokeStyle = col; g.lineWidth = s * w; g.beginPath(); g.moveTo(mid[0] - s * .1, mid[1] + dy * s); g.lineTo(mid[0] + s * .1, mid[1] + dy * s); g.stroke(); }
    g.lineCap = 'round';
  }
  g.strokeStyle = o.gb ? '#d8342b' : '#22304f'; g.lineWidth = s * .19; g.beginPath(); g.moveTo(hip[0], hip[1] - s * .01); g.lineTo(hip[0] + sw * s * .03, hip[1] + s * .05); g.stroke();
  leg(1);
  const hd = [neck[0] + s * .05, neck[1] - s * .13];
  g.strokeStyle = o.skin; g.lineWidth = s * .07; g.beginPath(); g.moveTo(...neck); g.lineTo(...hd); g.stroke();
  g.fillStyle = o.skin; g.beginPath(); g.arc(hd[0], hd[1], s * .115, 0, 7); g.fill();
  g.fillStyle = o.hair; g.beginPath(); g.arc(hd[0] - s * .015, hd[1] - s * .025, s * .12, Math.PI * .85, Math.PI * 1.8); g.fill();
  if (o.grey) { g.fillStyle = o.grey; g.fillRect(hd[0] - s * .085, hd[1] - s * .03, s * .04, s * .07); }
  g.fillStyle = '#222'; g.beginPath(); g.arc(hd[0] + s * .055, hd[1] - s * .005, s * .016, 0, 7); g.fill();
  if (o.tired) { g.beginPath(); g.arc(hd[0] + s * .07, hd[1] + s * .055, s * .028, 0, 7); g.fill(); }
  else { g.strokeStyle = '#7a3b2c'; g.lineWidth = s * .014; g.beginPath(); g.arc(hd[0] + s * .05, hd[1] + s * .03, s * .04, .2, 1.6); g.stroke(); }
  arm(1);
  g.restore();
}

export function scene(g, W, H, state, view) {
  g.lineJoin = 'round';
  const { race } = state, sc = SCENES[race.scene], me = state.me;
  const k = Math.max(.62, Math.min(1.25, Math.min(W / 800, H / 620))), px = M * k;
  const cam = me.x - (W * .36) / px, sx = x => (x - cam) * px;
  const top = H * .52, bot = H * .79;
  let gr = g.createLinearGradient(0, 0, 0, top); gr.addColorStop(0, sc.sky[0]); gr.addColorStop(1, sc.sky[1]);
  g.fillStyle = gr; g.fillRect(0, 0, W, H);

  const strip = (par, gap, fn) => { const o = cam * px * par, n0 = Math.floor(o / gap) - 1, n1 = Math.ceil((o + W) / gap) + 1; for (let n = n0; n <= n1; n++) fn(n * gap - o, n); };
  strip(.08, 260, (x, n) => { g.fillStyle = sc.far; g.beginPath(); g.ellipse(x, top, 220, 70 + 70 * hash(n), 0, Math.PI, 0); g.fill(); });
  if (sc.crowd) {
    const rows = sc.crowd, rh = 19 * k;
    g.fillStyle = sc.near; g.fillRect(0, top - rows * rh - 26 * k, W, rows * rh + 26 * k);
    for (let r = 0; r < rows; r++) strip(.5, 22 * k, (x, n) => {
      const h = hash(n * 7 + r * 131), y = top - 18 * k - r * rh + Math.sin(view.time * 7 + h * 40) * 2.5 * k;
      g.fillStyle = ['#e2574c', '#f4f4f4', '#3f8fd1', '#ffd23f', '#58a55c'][Math.floor(h * 5)]; g.fillRect(x - 6 * k, y, 12 * k, 14 * k);
      g.fillStyle = ['#e8b48e', '#8d5a3c', '#f1cba7', '#5e3b28'][Math.floor(hash(n + r * 17) * 4)]; g.beginPath(); g.arc(x, y - 4 * k, 5 * k, 0, 7); g.fill();
    });
    g.fillStyle = '#f4f4f4'; g.fillRect(0, top - 10 * k, W, 10 * k);
  } else strip(.35, 150 * k, (x, n) => {
    const h = hash(n);
    if (sc.houses) {
      const hh = (70 + 70 * h) * k, w = 130 * k; g.fillStyle = ['#b5684f', '#d8c3a0', '#8a94a8', '#c98f6b'][Math.floor(h * 4)]; g.fillRect(x, top - hh, w, hh);
      g.fillStyle = '#5a4b4b'; g.beginPath(); g.moveTo(x - 6, top - hh); g.lineTo(x + w / 2, top - hh - 34 * k); g.lineTo(x + w + 6, top - hh); g.fill();
      g.fillStyle = '#fff4c8'; for (let i = 0; i < 3; i++) g.fillRect(x + (16 + i * 40) * k, top - hh + 16 * k, 20 * k, 24 * k);
    } else if (sc.trees) {
      g.fillStyle = '#6b4c33'; g.fillRect(x - 6 * k, top - 60 * k, 12 * k, 60 * k);
      g.fillStyle = sc.near; g.beginPath(); g.arc(x, top - (80 + 30 * h) * k, (38 + 18 * h) * k, 0, 7); g.arc(x + 26 * k, top - 70 * k, 30 * k, 0, 7); g.fill();
    }
  });
  if (sc.lights) strip(.2, 420, x => { g.fillStyle = '#222848'; g.fillRect(x, 0, 6, top * .5); g.fillStyle = '#fffbe0'; g.fillRect(x - 32, top * .06, 70, 24); });

  g.fillStyle = sc.edge; g.fillRect(0, top, W, H - top);
  g.fillStyle = sc.ground; g.fillRect(0, top + 8 * k, W, bot - top);
  for (const t of race.terrain) {
    const a = sx(t.from), b = sx(t.to); if (b < 0 || a > W) continue;
    g.fillStyle = { mud: '#4d371d', hill: '#8f9a4e', down: '#b7c36a', wind: '#ffffff18' }[t.type]; g.fillRect(a, top + 8 * k, b - a, bot - top);
    g.fillStyle = '#fff'; g.font = `800 ${18 * k}px system-ui`; g.textAlign = 'left';
    g.fillText({ mud: 'MUD', hill: 'UPHILL ▲', down: 'DOWNHILL ▼', wind: 'HEADWIND' }[t.type], a + 8, top + 28 * k);
  }
  const now = race.terrain.find(t => me.x >= t.from && me.x < t.to)?.type;
  g.strokeStyle = sc.lanes ? '#fffb' : '#ffffff38'; g.lineWidth = 2 * k;
  if (sc.lanes) for (let i = 0; i <= 6; i++) { const y = top + 8 * k + (bot - top) * i / 6; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  else strip(1, 90 * k, x => { g.beginPath(); g.moveTo(x, (top + bot) / 2); g.lineTo(x + 40 * k, (top + bot) / 2); g.stroke(); });
  for (let m = 0; m <= race.len; m += race.len / 10) {
    const x = sx(m); if (x < -60 || x > W + 60 || m < 1 || m > race.len - 1) continue;
    g.fillStyle = '#fff'; g.fillRect(x, top - 34 * k, 4, 42 * k); g.fillStyle = '#d8342b'; g.fillRect(x, top - 38 * k, 44 * k, 20 * k);
    g.fillStyle = '#fff'; g.font = `700 ${12 * k}px system-ui`; g.textAlign = 'left'; g.fillText(`${Math.round(m / race.len * 100)}%`, x + 6, top - 23 * k);
  }
  // lanes slant so runners level with each other can all be seen
  const slant = y => ((top + bot) / 2 - y) * .8;
  const line = (m, text) => {
    const x = sx(m); if (x < -300 || x > W + 300) return;
    for (let i = 0; i < 12; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? '#111' : '#fff'; g.fillRect(x + j * 8 * k + slant(top + (bot - top) * (i + .5) / 12), top + 8 * k + (bot - top) * i / 12, 8 * k, (bot - top) / 12); }
    if (text) { g.fillStyle = '#d8342b'; g.fillRect(x - 60 * k, top - 100 * k, 140 * k, 36 * k); g.fillStyle = '#eee'; g.fillRect(x - 60 * k, top - 64 * k, 6, 72 * k); g.fillRect(x + 76 * k, top - 64 * k, 6, 72 * k); g.fillStyle = '#fff'; g.font = `800 ${22 * k}px system-ui`; g.textAlign = 'center'; g.fillText(text, x + 10 * k, top - 75 * k); }
  };
  line(0); line(race.len, 'FINISH');

  const all = [...state.rivals.map((r, i) => ({ r, lane: i })), { me: true, lane: state.rivals.length }].sort((a, b) => a.lane - b.lane);
  const n = all.length;
  for (const o of all) {
    const y = top + 8 * k + (bot - top) * (o.lane + .85) / n, size = 96 * k * (.82 + .35 * o.lane / n);
    const b = o.me ? me : o.r, x = sx(b.x) + slant(y);
    if (x < -90 || x > W + 90) continue;
    if (o.me) {
      g.fillStyle = '#ffd23f88'; g.beginPath(); g.ellipse(x, y, size * .36, size * .09, 0, 0, 7); g.fill();
      if (me.kicking) for (let i = 1; i < 4; i++) { g.strokeStyle = '#ffd23f99'; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 20 - i * 22, y - size * .2 * i); g.lineTo(x - 60 - i * 22, y - size * .2 * i); g.stroke(); }
      runner(g, { x, y, size, phase: view.phase, speed: me.v, shirt: race.vest === 'gb' ? '#1d3fa8' : '#d8342b', gb: race.vest === 'gb', ...DANIEL_LOOK, tired: me.bonk, kick: me.kicking });
      g.fillStyle = '#ffd23f'; g.font = `800 ${13 * k}px system-ui`; g.textAlign = 'center'; g.fillText('DANIEL', x, y - size * 1.12);
    } else {
      const h = hash(o.r.i + race.len);
      runner(g, { x, y, size, phase: o.r.x * 1.45 + o.r.i, speed: o.r.v, shirt: o.r.shirt, skin: ['#e8b48e', '#8d5a3c', '#f1cba7', '#5e3b28'][Math.floor(h * 4)], hair: ['#2b2018', '#8a5a2b', '#b9b2a8', '#111'][Math.floor(hash(o.r.i + 5) * 4)], shoe: '#fff' });
      g.fillStyle = '#fff'; g.strokeStyle = '#10203f'; g.lineWidth = 3; g.font = `700 ${11 * k}px system-ui`; g.textAlign = 'center'; g.strokeText(o.r.name, x, y - size * 1.1); g.fillText(o.r.name, x, y - size * 1.1);
    }
  }
  if (now === 'wind') { g.strokeStyle = '#ffffff88'; g.lineWidth = 2; for (let i = 0; i < 16; i++) { const x = W - ((view.time * (500 + i * 17) + i * 197) % (W + 200)), y = H * .2 + (i * 61 % (H * .6)); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 70, y); g.stroke(); } }
}
