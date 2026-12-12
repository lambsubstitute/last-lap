// All the canvas art. Nothing here changes the race.
import { DANIEL_LOOK } from './content.js';
import { legAt, inTransition, raceLen, AIR, place, shownTime, shownDist, fmtTime } from './sim.js';
import { PAL, quantize, outlined } from './pixel.js';

export const M = 46;               // pixels per game metre at scale 1

const SCENES = {
  park:    { clouds: true, sky: [PAL.sky, PAL.ice], far: PAL.lime, near: PAL.green, ground: PAL.tan, edge: PAL.green, trees: true },
  mud:     { clouds: true, sky: [PAL.dark, PAL.grey], far: PAL.olive, near: PAL.forest, ground: PAL.cocoa, edge: PAL.forest, trees: true },
  lake:    { clouds: true, sky: [PAL.sky, PAL.ice], far: PAL.lime, near: PAL.green, ground: PAL.blue, edge: PAL.sand, trees: true },
  road:    { clouds: true, sky: [PAL.sky, PAL.ice], far: PAL.grey, near: PAL.dark, ground: PAL.dark, edge: PAL.grey, houses: true },
  track:   { sky: [PAL.peach, PAL.sand], far: PAL.lime, near: PAL.green, ground: PAL.orange, edge: PAL.green, lanes: true, crowd: 2 },
  stadium: { sky: [PAL.black, PAL.ink], far: PAL.ink, near: PAL.navy, ground: PAL.crimson, edge: PAL.forest, lanes: true, crowd: 6, lights: true },
};
const hash = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };

// o: {x, y, size, phase, speed, shirt, gb, hair, skin, grey, tired}
export function runner(g, o) {
  const s = o.size, run = Math.min(1, o.speed / 6), sw = Math.sin(o.phase), A = 0.95 * run + 0.06;
  g.save(); g.translate(o.x, o.y); g.lineCap = 'round'; g.lineJoin = 'round';
  g.translate(0, -Math.abs(Math.cos(o.phase)) * s * .05 * run);
  const lean = .12 * run + (o.tired ? .2 : 0);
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


const SKINS = [PAL.skin, PAL.cocoa, PAL.tan, PAL.umber], HAIRS = [PAL.brown, PAL.olive, PAL.grey, PAL.black];

// Head with hair, goggles or helmet. Used by the swimmer and the cyclist.
function head(g, x, y, r, o, gear) {
  g.fillStyle = o.skin; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  if (gear === 'cap') { g.fillStyle = o.cap; g.beginPath(); g.arc(x - r * .1, y - r * .1, r * 1.02, Math.PI * .8, Math.PI * 2.05); g.fill(); g.fillStyle = '#111'; g.fillRect(x + r * .2, y - r * .25, r * .75, r * .3); }
  else if (gear === 'helmet') { g.fillStyle = o.cap; g.beginPath(); g.ellipse(x - r * .15, y - r * .45, r * 1.25, r * .8, -.15, Math.PI, 0); g.fill(); }
  else { g.fillStyle = o.hair; g.beginPath(); g.arc(x - r * .13, y - r * .22, r * 1.04, Math.PI * .85, Math.PI * 1.8); g.fill(); }
}
export function swimmer(g, o) {
  const s = o.size, t = o.phase;
  g.save(); g.translate(o.x, o.y); g.lineCap = 'round';
  g.strokeStyle = o.shirt; g.lineWidth = s * .16; g.beginPath(); g.moveTo(-s * .38, -s * .02); g.lineTo(s * .05, -s * .06); g.stroke();
  for (const d of [0, Math.PI]) {           // arms turn over like a windmill
    const a = t + d, up = Math.sin(a) > 0;
    g.strokeStyle = up ? o.skin : '#2b6a96'; g.lineWidth = s * .06;
    g.beginPath(); g.moveTo(s * .05, -s * .08); g.lineTo(s * .05 + Math.cos(a) * s * .3, -s * .08 - Math.sin(a) * s * .26); g.stroke();
  }
  g.strokeStyle = o.skin; g.lineWidth = s * .07; g.beginPath(); g.moveTo(-s * .38, -s * .02); g.lineTo(-s * .62, -s * .04 + Math.sin(t * 3) * s * .04); g.stroke();
  head(g, s * .14, -s * .1, s * .095, o, 'cap');
  g.restore();
}
export function cyclist(g, o) {
  const s = o.size, t = o.phase, R = s * .2;
  g.save(); g.translate(o.x, o.y); g.lineCap = 'round'; g.lineJoin = 'round';
  const back = [-s * .32, -R], front = [s * .32, -R], crank = [-s * .02, -R], seat = [-s * .14, -s * .55], bars = [s * .24, -s * .58];
  g.strokeStyle = '#222'; g.lineWidth = s * .025;
  for (const w of [back, front]) { g.beginPath(); g.arc(w[0], w[1], R, 0, 7); g.stroke(); for (let i = 0; i < 3; i++) { const a = -o.wheel + i * 2.1; g.beginPath(); g.moveTo(w[0], w[1]); g.lineTo(w[0] + Math.cos(a) * R, w[1] + Math.sin(a) * R); g.stroke(); } }
  g.strokeStyle = o.frame; g.lineWidth = s * .04; g.beginPath(); g.moveTo(...back); g.lineTo(...crank); g.lineTo(...seat); g.lineTo(...back); g.moveTo(...crank); g.lineTo(...bars); g.lineTo(...front); g.moveTo(...seat); g.lineTo(bars[0] - s * .04, bars[1]); g.stroke();
  const hip = [seat[0], seat[1] - s * .05], shoulder = [s * .12, -s * .82];
  const leg = d => {                         // feet go round with the pedals
    const a = t + d, f = [crank[0] + Math.cos(a) * s * .1, crank[1] + Math.sin(a) * s * .1];
    const dx = f[0] - hip[0], dy = f[1] - hip[1], L = Math.hypot(dx, dy), l = s * .25, h = Math.sqrt(Math.max(0, l * l - L * L / 4));
    const k = [hip[0] + dx / 2 + dy / L * h, hip[1] + dy / 2 - dx / L * h];
    g.strokeStyle = o.skin; g.lineWidth = s * .075; g.beginPath(); g.moveTo(...hip); g.lineTo(...k); g.lineTo(...f); g.stroke();
    g.strokeStyle = o.shoe || '#fff'; g.lineWidth = s * .08; g.beginPath(); g.moveTo(f[0] - s * .03, f[1]); g.lineTo(f[0] + s * .05, f[1]); g.stroke();
  };
  leg(Math.PI);
  g.strokeStyle = o.shirt; g.lineWidth = s * .18; g.beginPath(); g.moveTo(...hip); g.lineTo(...shoulder); g.stroke();
  if (o.gb) { g.strokeStyle = '#fff'; g.lineWidth = s * .04; g.beginPath(); g.moveTo(hip[0] + s * .07, hip[1] - s * .1); g.lineTo(shoulder[0] - s * .05, shoulder[1] + s * .06); g.stroke(); }
  leg(0);
  g.strokeStyle = o.skin; g.lineWidth = s * .06; g.beginPath(); g.moveTo(...shoulder); g.lineTo(bars[0] - s * .02, bars[1] - s * .02); g.stroke();
  head(g, shoulder[0] + s * .1, shoulder[1] - s * .07, s * .095, o, 'helmet');
  g.restore();
}
function obstacle(g, type, x, y, s) {
  g.save(); g.translate(x, y); g.lineCap = 'round';
  const f = (c, fn) => { g.fillStyle = c; g.beginPath(); fn(); g.fill(); };
  if (type === 'puddle') f('#5d8fb8cc', () => g.ellipse(0, 0, s * .32, s * .07, 0, 0, 7));
  else if (type === 'pothole') { f('#2a2c30', () => g.ellipse(0, 0, s * .3, s * .07, 0, 0, 7)); f('#4a4e55', () => g.ellipse(0, -s * .015, s * .22, s * .04, 0, 0, 7)); }
  else if (type === 'ditch') f('#3b2a14', () => g.ellipse(0, 0, s * .38, s * .08, 0, 0, 7));
  else if (type === 'root') { g.strokeStyle = PAL.umber; g.lineWidth = s * .05; g.beginPath(); g.moveTo(-s * .3, 0); g.quadraticCurveTo(0, -s * .14, s * .3, 0); g.stroke(); }
  else if (type === 'log') { f('#7b5534', () => g.roundRect(-s * .3, -s * .14, s * .6, s * .14, s * .07)); f('#c49a6c', () => g.ellipse(s * .3, -s * .07, s * .04, s * .07, 0, 0, 7)); }
  else if (type === 'cone') { f('#ff7a1a', () => { g.moveTo(-s * .08, 0); g.lineTo(0, -s * .26); g.lineTo(s * .08, 0); }); f('#fff', () => g.rect(-s * .05, -s * .14, s * .1, s * .04)); }
  else if (type === 'kerb') { for (let i = 0; i < 4; i++) f(i % 2 ? '#fff' : '#d8342b', () => g.rect(-s * .24 + i * s * .12, -s * .07, s * .12, s * .07)); }
  else if (type === 'hurdle') { g.strokeStyle = '#eee'; g.lineWidth = s * .03; g.beginPath(); g.moveTo(-s * .2, 0); g.lineTo(-s * .2, -s * .3); g.moveTo(s * .2, 0); g.lineTo(s * .2, -s * .3); g.stroke(); for (let i = 0; i < 4; i++) f(i % 2 ? '#fff' : '#111', () => g.rect(-s * .24 + i * s * .12, -s * .34, s * .12, s * .06)); }
  else if (type === 'dog') {
    f('#a0682e', () => g.ellipse(0, -s * .12, s * .16, s * .07, 0, 0, 7)); f('#a0682e', () => g.arc(s * .17, -s * .2, s * .06, 0, 7));
    g.strokeStyle = '#a0682e'; g.lineWidth = s * .035; g.beginPath(); for (const lx of [-s * .1, s * .1]) { g.moveTo(lx, -s * .08); g.lineTo(lx, 0); } g.moveTo(-s * .15, -s * .14); g.lineTo(-s * .24, -s * .22); g.stroke();
    g.strokeStyle = '#d8342b'; g.lineWidth = 2; g.beginPath(); g.moveTo(s * .14, -s * .17); g.lineTo(s * .5, -s * .5); g.stroke();
  }
  g.restore();
}
function scene(g, W, H, state, view) {
  const { race } = state, me = state.me, len = raceLen(race), myLeg = legAt(race, me.x);
  const sc = SCENES[{ swim: 'lake', bike: 'road', run: race.scene }[myLeg.sport]];
  const k = Math.max(.22, Math.min(W / 800, H / 620) * 1.1);   // W and H are low-res pixels here
  view.zoom ??= 1;
  view.zoom += (({ swim: 1.1, bike: .5, run: 1 })[myLeg.sport] - view.zoom) * .06;   // zoom out on the bike to see potholes coming
  const tall = H > W * 1.3, top = H * (tall ? .44 : .52), bot = H * (tall ? .74 : .79), mid = (top + bot) / 2;
  // lanes slant so runners level with each other can all be seen (less on narrow phones)
  const tilt = .8 * Math.min(1, W / 700), slant = y => (mid - y) * tilt;
  const n = state.rivals.length + 1, laneY = l => top + 8 * k + (bot - top) * (l + .85) / n;
  const px = M * k * view.zoom, cam = me.x - (W * .27 - slant(laneY(n - 1))) / px, sx = x => (x - cam) * px;
  // text is drawn later at full screen resolution, so it stays sharp
  const labels = view.labels = [];
  const label = (text, x, y, o = {}) => labels.push({ text, x, y, size: 11, align: 'center', col: PAL.white, outline: true, ...o });
  let gr = g.createLinearGradient(0, 0, 0, top);
  gr.addColorStop(0, sc.sky[0]); gr.addColorStop(.75, sc.sky[1]); gr.addColorStop(1, sc.sky[1]);
  g.fillStyle = gr; g.fillRect(0, 0, W, H);

  const strip = (par, gap, fn) => { const o = cam * px * par, n0 = Math.floor(o / gap) - 1, n1 = Math.ceil((o + W) / gap) + 1; for (let n = n0; n <= n1; n++) fn(n * gap - o, n); };
  if (sc.clouds) strip(.03, 210 * k, (x, n) => {   // puffy clouds, lit from above
    const y = top * (.15 + .35 * hash(n * 3)), r = (14 + 10 * hash(n)) * k;
    g.fillStyle = '#d8e8f8'; for (const [dx, dy, rr] of [[-1.1, .25, .8], [0, 0, 1], [1.1, .3, .75]]) { g.beginPath(); g.arc(x + dx * r, y + dy * r, rr * r, 0, 7); g.fill(); }
    g.fillStyle = '#ffffff'; for (const [dx, dy, rr] of [[-1.1, .1, .6], [0, -.2, .8], [1.1, .15, .55]]) { g.beginPath(); g.arc(x + dx * r, y + dy * r, rr * r, 0, 7); g.fill(); }
  });
  strip(.08, 260 * k, (x, n) => {   // far hills with a lit top edge
    const hh = (70 + 70 * hash(n)) * k;
    g.fillStyle = sc.far; g.beginPath(); g.ellipse(x, top, 220 * k, hh, 0, Math.PI, 0); g.fill();
    g.fillStyle = '#ffffff22'; g.beginPath(); g.ellipse(x - 20 * k, top - hh * .1, 180 * k, hh * .88, 0, Math.PI * 1.05, Math.PI * 1.6); g.fill();
  });
  if (sc.crowd) {
    const rows = sc.crowd, rh = 19 * k;
    g.fillStyle = sc.near; g.fillRect(0, top - rows * rh - 26 * k, W, rows * rh + 26 * k);
    for (let r = 0; r < rows; r++) strip(.5, 22 * k, (x, n) => {
      const h = hash(n * 7 + r * 131), y = top - 18 * k - r * rh + Math.sin(view.time * 7 + h * 40) * 2.5 * k;
      g.fillStyle = ['#e2574c', '#f4f4f4', '#3f8fd1', '#ffd23f', '#58a55c'][Math.floor(h * 5)]; g.fillRect(x - 6 * k, y, 12 * k, 14 * k);
      g.fillStyle = SKINS[Math.floor(hash(n + r * 17) * 4)]; g.beginPath(); g.arc(x, y - 4 * k, 5 * k, 0, 7); g.fill();
    });
    g.fillStyle = '#f4f4f4'; g.fillRect(0, top - 10 * k, W, 10 * k);
  } else strip(.35, 150 * k, (x, n) => {
    const h = hash(n);
    if (sc.houses) {
      const hh = (70 + 70 * h) * k, w = 130 * k; g.fillStyle = [PAL.cocoa, PAL.tan, PAL.lilac, PAL.peach][Math.floor(h * 4)]; g.fillRect(x, top - hh, w, hh);
      g.fillStyle = PAL.maroon; g.beginPath(); g.moveTo(x - 6, top - hh); g.lineTo(x + w / 2, top - hh - 34 * k); g.lineTo(x + w + 6, top - hh); g.fill();
      g.fillStyle = '#00000020'; g.fillRect(x + w - 14 * k, top - hh, 14 * k, hh);   // shaded side
      for (let i = 0; i < 3; i++) { g.fillStyle = PAL.ink; g.fillRect(x + (16 + i * 40) * k, top - hh + 16 * k, 20 * k, 24 * k); g.fillStyle = PAL.ice; g.fillRect(x + (16 + i * 40) * k, top - hh + 16 * k, 9 * k, 11 * k); }
    } else if (sc.trees) {
      g.fillStyle = PAL.umber; g.fillRect(x - 6 * k, top - 60 * k, 12 * k, 60 * k);
      const ty = top - (80 + 30 * h) * k, tr = (38 + 18 * h) * k;
      g.fillStyle = sc.near; g.beginPath(); g.arc(x, ty, tr, 0, 7); g.arc(x + 26 * k, top - 70 * k, 30 * k, 0, 7); g.fill();
      g.fillStyle = '#ffffff26'; g.beginPath(); g.arc(x - tr * .25, ty - tr * .25, tr * .6, 0, 7); g.fill();   // highlight
      g.fillStyle = '#00000022'; g.beginPath(); g.arc(x + 26 * k, top - 62 * k, 24 * k, 0, 7); g.fill();
    }
  });
  if (sc.lights) strip(.2, 420, x => { g.fillStyle = PAL.dark; g.fillRect(x, 0, 6, top * .5); g.fillStyle = PAL.white; g.fillRect(x - 32, top * .06, 70, 24); });

  // ground: each leg has its own surface
  g.fillStyle = sc.edge; g.fillRect(0, top, W, H - top);
  g.fillStyle = '#ffffff30'; g.fillRect(0, top, W, Math.max(1, 2 * k));
  g.fillStyle = '#00000024'; strip(1, 34 * k, (x, n) => { if (n % 2) g.fillRect(x, bot, 34 * k, H - bot); });   // mown stripes
  for (const leg of race._legs) {
    const a = Math.max(0, sx(leg.from)), b = Math.min(W, sx(leg.to)); if (b <= a) continue;
    const surf = { swim: SCENES.lake, bike: SCENES.road, run: SCENES[race.scene] }[leg.sport];
    g.fillStyle = surf.ground; g.fillRect(a, top + 8 * k, b - a, bot - top);
    if (leg.sport === 'swim') { g.strokeStyle = '#ffffff40'; g.lineWidth = 2; strip(1, 40 * k, (x, n) => { if (x < a || x > b) return; const y = top + 20 * k + hash(n) * (bot - top - 30 * k); g.beginPath(); g.arc(x, y + Math.sin(view.time * 3 + n) * 3, 10 * k, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }); }
  }
  for (const t of race.terrain ?? []) {
    const a = sx(t.from), b = sx(t.to); if (b < 0 || a > W) continue;
    g.fillStyle = { mud: PAL.brown, hill: '#ffffff20', down: '#ffffff12', wind: '#ffffff18' }[t.type]; g.fillRect(a, top + 8 * k, b - a, bot - top);
    label({ mud: 'MUD', hill: 'UPHILL ▲', down: 'DOWNHILL ▼', wind: 'HEADWIND' }[t.type], Math.max(a, 2) + 4, top + 6 * k + 6, { size: 12, align: 'left' });
  }
  const now = (race.terrain ?? []).find(t => me.x >= t.from && me.x < t.to)?.type;
  g.strokeStyle = sc.lanes && myLeg.sport === 'run' ? '#fffb' : '#ffffff38'; g.lineWidth = 2 * k;
  if (sc.lanes && myLeg.sport === 'run') for (let i = 0; i <= 6; i++) { const y = top + 8 * k + (bot - top) * i / 6; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  else if (myLeg.sport !== 'swim') strip(1, 90 * k * view.zoom, x => { g.beginPath(); g.moveTo(x, mid); g.lineTo(x + 40 * k * view.zoom, mid); g.stroke(); });
  for (let m = len / 10; m < len - 1; m += len / 10) {
    const x = sx(m); if (x < -60 || x > W + 60) continue;
    g.fillStyle = '#fff'; g.fillRect(x, top - 34 * k, 4, 42 * k); g.fillStyle = '#d8342b'; g.fillRect(x, top - 38 * k, 44 * k, 20 * k);
    label(`${Math.round(m / len * 100)}%`, x + 22 * k, top - 28 * k, { size: 10, outline: false });
  }
  const banner = (m, text, col = '#d8342b') => {
    const x = sx(m); if (x < -300 || x > W + 300) return;
    g.fillStyle = col; g.fillRect(x - 70 * k, top - 100 * k, 140 * k, 36 * k); g.fillStyle = '#eee'; g.fillRect(x - 70 * k, top - 64 * k, 6, 72 * k); g.fillRect(x + 66 * k, top - 64 * k, 6, 72 * k);
    label(text, x, top - 82 * k, { size: 13, outline: false });
  };
  const line = m => { const x = sx(m); if (x < -300 || x > W + 300) return; for (let i = 0; i < 12; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? '#111' : '#fff'; g.fillRect(x + j * 8 * k + slant(top + (bot - top) * (i + .5) / 12), top + 8 * k + (bot - top) * i / 12, 8 * k, (bot - top) / 12); } };
  line(0); line(len); banner(len, 'FINISH');
  for (const leg of race._legs.slice(1)) {
    banner(leg.from, leg.sport === 'bike' ? 'T1 · BIKE' : 'T2 · RUN', '#2c4fb0');
    const x = sx(leg.from) + 30 * k; if (x > -100 && x < W + 100) { g.strokeStyle = '#ccc'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, top + 4 * k); g.lineTo(x + 90 * k, top + 4 * k); g.stroke(); }
  }

  const all = [...state.rivals.map((r, i) => ({ r, lane: i })), { me: true, lane: state.rivals.length }];
  // obstacles sit in every lane, drawn behind the runner in that lane
  const obs = (race.obstacles ?? []).filter(o => { const x = sx(o.x); return x > -80 && x < W + 80; });
  const zs = Math.sqrt(view.zoom);
  for (const o of all) {
    const y = laneY(o.lane), size = 96 * k * zs * (.82 + .35 * o.lane / n);
    for (const ob of obs) outlined(g, sx(ob.x) + slant(y), y, size, c => obstacle(c, ob.type, 0, 0, size), '#10101880');
    const b = o.me ? me : o.r, x = sx(b.x) + slant(y);
    if (x < -90 || x > W + 90) continue;
    const leg = legAt(race, b.x), lift = b.air > 0 ? Math.sin(Math.PI * (1 - b.air / AIR)) * size * (leg.sport === 'bike' ? .22 : .38) : 0;
    const look = o.me
      ? { shirt: race.vest === 'gb' ? '#1d3fa8' : race.vest === 'tri' ? '#13856f' : '#d8342b', gb: race.vest === 'gb', ...DANIEL_LOOK, tired: me.bonk, cap: race.vest === 'gb' ? '#fff' : '#d8342b', frame: '#d8342b', shoe: '#ffe14d' }
      : { shirt: o.r.shirt, skin: SKINS[Math.floor(hash(o.r.i + len) * 4)], hair: HAIRS[Math.floor(hash(o.r.i + 5) * 4)], shoe: '#fff', cap: o.r.shirt, frame: '#555' };
    const trip = b.stumble > .4 && !(o.me && me.foot && me.stumble < .4);
    const phase = o.me ? view.phase : b.x * 1.45 + o.r.i;
    const swim = leg.sport === 'swim', bike = leg.sport === 'bike' && !inTransition(race, b.x);
    if (!swim) { g.fillStyle = '#00000038'; g.beginPath(); g.ellipse(x, y + 1, size * (bike ? .45 : .3) * (1 - lift / size), size * .05, 0, 0, 7); g.fill(); }
    if (o.me) { g.strokeStyle = PAL.gold; g.lineWidth = 1; g.beginPath(); g.ellipse(x, y + 1, size * .42, size * .1, 0, 0, 7); g.stroke(); }
    const fig = { x: 0, y: 0, size, phase, speed: b.v, ...look };
    outlined(g, x, y - lift, size, c => {
      if (trip) c.rotate(.5);
      if (swim) swimmer(c, { ...fig, phase: phase * 1.6 });
      else if (bike) cyclist(c, { ...fig, phase: phase * .45, wheel: b.x * 2.2 });
      else runner(c, { ...fig, speed: Math.min(b.v, 7) });
    });
    if (swim) { g.fillStyle = '#2f78d8b0'; g.fillRect(x - size * .75, y, size * 1.2, size * .12); g.fillStyle = '#ffffffa0'; for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(x - size * (.4 + i * .18), y + 1, size * .09, size * .025, 0, 0, 7); g.fill(); } }
    const ty = y - lift - size * (leg.sport === 'swim' ? .35 : 1.1);
    if (view.racing) label(o.me ? 'DANIEL' : o.r.name, x, ty - 4, { size: o.me ? 14 : 12, col: o.me ? PAL.gold : PAL.white });
  }
  // warn about the next obstacle before it comes on screen
  const next = (race.obstacles ?? []).find(o => o.x > me.x);
  if (next && me.finish === null) {
    const secs = (next.x - me.x) / Math.max(me.v, 1), x = sx(next.x) + slant(laneY(n - 1));
    if (secs < 2.5 && x > W - 4) { const y = laneY(n - 1) - 24 * k; g.fillStyle = PAL.black; g.fillRect(W - 15, y - 1, 13, 16); g.fillStyle = PAL.gold; g.fillRect(W - 14, y, 11, 14); label('!', W - 8.5, y + 7, { size: 13, col: PAL.black, outline: false }); }
  }
  if (now === 'wind') { g.strokeStyle = '#ffffff88'; g.lineWidth = 2; for (let i = 0; i < 16; i++) { const x = W - ((view.time * (500 + i * 17) + i * 197) % (W + 200)), y = H * .2 + (i * 61 % (H * .6)); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 70, y); g.stroke(); } }
}

// The whole frame: draw the scene small with 15-bit colour, scale it up with hard pixels,
// then draw the text and HUD sharp at full screen resolution.
const off = typeof document !== 'undefined' ? document.createElement('canvas') : null;
const og = off?.getContext('2d', { willReadFrequently: true });
if (og) {   // thin lines vanish at this size, so nothing is drawn thinner than one pixel
  const lw = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'lineWidth');
  Object.defineProperty(og, 'lineWidth', { get() { return lw.get.call(this); }, set(v) { lw.set.call(this, Math.max(1, v)); } });
}
export const TARGET = 320;   // low-res pixels along the short side of the screen
const FONT = '"Trebuchet MS", "Avenir Next", system-ui, sans-serif';

// ui: { racing, flash, reserve (CSS px kept clear for the Quit button), dpr }
export function render(ctx, Wd, Hd, state, view, ui) {
  const p = Math.max(1, Math.round(Math.min(Wd, Hd) / TARGET)), lw = Math.ceil(Wd / p), lh = Math.ceil(Hd / p);
  if (off.width !== lw || off.height !== lh) { off.width = lw; off.height = lh; }
  og.setTransform(1, 0, 0, 1, 0, 0); og.imageSmoothingEnabled = false;
  view.racing = ui.racing;
  scene(og, lw, lh, state, view);
  og.putImageData(quantize(og.getImageData(0, 0, lw, lh)), 0, 0);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false;
  ctx.drawImage(off, 0, 0, lw * p, lh * p);
  // from here on, draw in low-res units but at full sharpness; css converts CSS px to those units
  ctx.setTransform(p, 0, 0, p, 0, 0);
  const css = ui.dpr / p;
  for (const l of view.labels) text(ctx, l.text, l.x, l.y, { ...l, size: l.size * css });
  if (ui.racing) hud(ctx, lw, lh, state, ui, css);
  if (ui.flash) {
    let size = 30 * css; ctx.font = `900 ${size}px ${FONT}`;
    size = Math.min(size, size * lw * .9 / ctx.measureText(ui.flash).width);
    text(ctx, ui.flash, lw / 2, lh * .32, { size, weight: 900, col: PAL.white, shadow: true });
  }
  return p;
}

function text(g, str, x, y, { size, col = PAL.white, align = 'center', outline = true, weight = 800, shadow = false }) {
  g.font = `${weight} ${size}px ${FONT}`; g.textAlign = align; g.textBaseline = 'middle'; g.lineJoin = 'round';
  if (shadow) { g.fillStyle = PAL.black; g.fillText(str, x + size * .08, y + size * .08); }
  if (outline || shadow) { g.strokeStyle = PAL.black; g.lineWidth = Math.max(size * .22, .5); g.strokeText(str, x, y); }
  g.fillStyle = col; g.fillText(str, x, y);
}

const ord = n => n + (['th', 'st', 'nd', 'rd'][n] ?? 'th');
function box(g, x, y, w, h, u) {
  g.fillStyle = '#101830d8'; g.beginPath(); g.roundRect(x, y, w, h, 4 * u); g.fill();
  g.strokeStyle = '#f8f8f8c0'; g.lineWidth = 1.5 * u; g.stroke();
}
function bar(g, x, y, w, h, frac, col, u) {
  g.fillStyle = PAL.ink; g.beginPath(); g.roundRect(x, y, w, h, h / 2); g.fill();
  if (frac > 0) {
    const fw = Math.max(h, w * Math.min(1, frac));
    const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, '#ffffff'); gr.addColorStop(.25, col); gr.addColorStop(1, col);
    g.fillStyle = gr; g.beginPath(); g.roundRect(x, y, fw, h, h / 2); g.fill();
  }
  g.strokeStyle = PAL.black; g.lineWidth = 1.5 * u; g.beginPath(); g.roundRect(x, y, w, h, h / 2); g.stroke();
}
// u: low-res units per CSS pixel
function hud(g, W, H, state, ui, u) {
  const { me, race } = state, pad = 8 * u, x0 = pad, right = W - ui.reserve * u - pad;
  const pl = ord(place(state)), clock = fmtTime(shownTime(race, me.finish ?? state.t));
  const { leg, m } = shownDist(race, me.x), many = race.legs.length > 1, km = leg.shownM >= 10000;
  const f = v => km ? (v / 1000).toFixed(1) : Math.round(v);
  const dist = `${many ? { swim: 'Swim', bike: 'Bike', run: 'Run' }[leg.sport] + ' · ' : ''}${f(m)} / ${f(leg.shownM)} ${km ? 'km' : 'm'}`;
  const chip = (str, x, y, size, col) => {
    g.font = `900 ${size}px ${FONT}`; const w = g.measureText(str).width + 14 * u, h = size + 10 * u;
    box(g, x, y, w, h, u); text(g, str, x + w / 2, y + h / 2 + size * .04, { size, col, weight: 900, outline: false });
    return w;
  };
  let x = x0, y = pad;
  x += chip(pl, x, y, 26 * u, PAL.gold) + 6 * u;
  x += chip(clock, x, y, 21 * u, PAL.white) + 6 * u;
  g.font = `900 ${15 * u}px ${FONT}`;
  const dw = g.measureText(dist).width + 14 * u;
  if (x + dw <= right) chip(dist, x, y + 5 * u, 15 * u, PAL.ice), y += 36 * u + 6 * u;
  else { y += 36 * u + 6 * u; chip(dist, x0, y, 15 * u, PAL.ice); y += 25 * u + 6 * u; }
  const w = W - 2 * pad, bh = 18 * u;
  const e = Math.min(1, me.energy / 100);
  bar(g, x0, y, w, bh, e, e > .4 ? PAL.lime : e > .18 ? PAL.peach : PAL.red, u);
  const elabel = me.bonk ? 'Out of puff! Slow down' : me.drafting && leg.sport === 'bike' ? 'Too close! Pass or drop back' : me.drafting ? 'Tucked in, saving puff' : 'Energy';
  text(g, elabel, x0 + 8 * u, y + bh / 2 + u * .5, { size: 12.5 * u, align: 'left' });
  y += bh + 6 * u;
  // tap speed: blue slow, greens good, orange and red too hot
  const zones = [[0, 2.5, PAL.navy], [2.5, 3.5, PAL.forest], [3.5, 4.5, PAL.green], [4.5, 5.25, PAL.olive], [5.25, 7, PAL.crimson]];
  g.save(); g.beginPath(); g.roundRect(x0, y, w, bh, bh / 2); g.clip();
  for (const [a, b, c] of zones) { g.fillStyle = c; g.fillRect(x0 + w * a / 7, y, w * (b - a) / 7 + 1, bh); }
  g.fillStyle = '#ffffff30'; g.fillRect(x0, y, w, bh * .3);
  g.restore();
  g.strokeStyle = PAL.black; g.lineWidth = 1.5 * u; g.beginPath(); g.roundRect(x0, y, w, bh, bh / 2); g.stroke();
  const nx = x0 + Math.min(1, me.cad / 7) * w;
  g.fillStyle = PAL.white; g.strokeStyle = PAL.black; g.lineWidth = u; g.beginPath(); g.roundRect(nx - 2.5 * u, y - 3 * u, 5 * u, bh + 6 * u, 2 * u); g.fill(); g.stroke();
  const what = { swim: 'Stroke', bike: 'Pedal', run: 'Foot' }[leg.sport];
  text(g, state.t < 4 ? 'Tap speed: green is good' : me.cad > 5.25 ? `${what} speed: too hot` : me.rhythm > .75 ? `${what} speed: smooth` : `${what} speed: keep it even`, x0 + 8 * u, y + bh / 2 + u * .5, { size: 12.5 * u, align: 'left' });
  y += bh + 10 * u;
  // route map: one strip per leg, a dot per runner
  const mh = 6 * u;
  for (const l of race._legs) { g.fillStyle = { swim: PAL.blue, bike: PAL.dark, run: PAL.ink }[l.sport]; g.fillRect(x0 + w * l.from / state.len, y, w * (l.to - l.from) / state.len, mh); }
  g.strokeStyle = PAL.black; g.lineWidth = u; g.strokeRect(x0, y, w, mh);
  const dot = (frac, r, col) => { g.fillStyle = col; g.strokeStyle = PAL.black; g.lineWidth = u; g.beginPath(); g.arc(x0 + Math.min(1, frac) * w, y + mh / 2, r, 0, 7); g.fill(); g.stroke(); };
  for (const r of state.rivals) dot(r.x / state.len, 3.5 * u, r.shirt);
  dot(me.x / state.len, 5.5 * u, PAL.gold);
}
