// Race rules. No page code in here, so tests can run it in Node.
export const DT = 1 / 60;
export const CRUISE = 4;           // steps per second of a well-judged run
export const CRUISE_SPEED = 6.6;   // game metres per second at that cadence
const COUNTDOWN = 3;

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
}

export const TERRAIN = {
  flat: { speed: 1, drain: 1 },
  mud: { speed: 0.76, drain: 1.6 },
  hill: { speed: 0.8, drain: 1.75 },
  down: { speed: 1.12, drain: 0.6 },
  wind: { speed: 0.9, drain: 1.45 },
};

export function terrainAt(race, x) {
  return race.terrain.find(t => x >= t.from && x < t.to)?.type ?? 'flat';
}

// help: 0 to 3. Goes up after failed tries so nobody gets stuck.
export function createRace(race, { perk = null, help = 0, seed = 1 } = {}) {
  const rand = rng(seed * 7919 + 13);
  return {
    race, perk, t: -COUNTDOWN, over: false,
    drainK: 78 / (race.len / CRUISE_SPEED) * (1 - help * 0.06),
    me: {
      x: 0, v: 0, energy: perk === 'roller' ? 112 : 100, cad: 0, rhythm: 0.5, foot: null, tapT: null, avg: 0.25,
      bonk: false, kickLeft: perk === 'warmup' ? 7.5 : 5.5, kicking: false, drafting: false, stumble: 0,
      penalty: 0, finish: null, steps: 0,
    },
    rivals: race.rivals.map((r, i) => ({
      ...r, i, x: 0, v: 0, finish: null,
      base: CRUISE_SPEED * (r.pace + (rand() - 0.5) * 0.012) * (1 - help * 0.02),
      phase: rand() * 6.28,
    })),
  };
}

export function tap(s, foot) {
  const me = s.me;
  if (me.finish !== null) return 'done';
  if (s.t < 0) {                      // jumped the gun
    if (s.t > -1 && !me.penalty) { me.penalty = 0.7; return 'false'; }
    return 'wait';
  }
  if (s.t < me.penalty) return 'wait';
  if (me.foot === foot) {             // same foot twice
    me.rhythm *= 0.6; me.v *= 0.93; me.stumble = 0.35;
    return 'stumble';
  }
  if (me.tapT !== null) {
    const gap = clamp(s.t - me.tapT, 0.05, 1);
    const off = Math.abs(gap - me.avg) / me.avg;
    me.rhythm = clamp(me.rhythm + (clamp(1 - off * 2.2, 0, 1) - me.rhythm) * 0.22, 0, 1);
    me.avg += (gap - me.avg) * 0.35;
  }
  me.foot = foot; me.tapT = s.t; me.steps++;
  return 'step';
}

export function kick(s) {
  const me = s.me;
  if (s.t < 0 || me.finish !== null || me.kickLeft <= 0 || me.kicking || me.bonk) return false;
  me.kicking = true;
  return true;
}

export function step(s) {
  if (s.over) return;
  s.t += DT;
  if (s.t < 0) return;
  const { race, me } = s;

  const ter = TERRAIN[terrainAt(race, me.x)];
  const windy = ter === TERRAIN.wind;
  me.drafting = s.rivals.some(r => r.x - me.x > 0.5 && r.x - me.x < 4);

  // cadence comes from the average gap, and dies away when the taps stop
  let cad = me.tapT === null || me.steps < 2 ? (me.steps ? 2 : 0) : 1 / me.avg;
  if (me.tapT !== null) {
    const idle = s.t - me.tapT;
    if (idle > me.avg * 1.6) cad *= clamp(1 - (idle - me.avg * 1.6) * 1.6, 0, 1);
  }
  me.cad = cad;
  me.stumble = Math.max(0, me.stumble - DT);

  if (me.kicking) {
    me.kickLeft -= DT;
    if (me.kickLeft <= 0 || me.bonk) { me.kickLeft = 0; me.kicking = false; }
  }

  const eff = Math.min(cad, 7);       // faster than 7 steps a second gains nothing
  let target = eff < 0.3 ? 0 : (3 + 0.9 * (me.bonk ? Math.min(eff, 3) : eff)) * (0.86 + 0.14 * me.rhythm);
  target *= windy && me.drafting ? 1 : ter.speed;
  if (s.perk === 'shoes') target *= 1.025;
  if (me.kicking) target *= 1.2;
  if (me.bonk) target *= 0.68;
  me.v += (target - me.v) * Math.min(1, DT * 2.2);
  me.x += me.v * DT;

  let drain = s.drainK * Math.pow(eff / CRUISE, 3);
  drain *= windy && me.drafting ? 0.8 : ter.drain;
  if (me.drafting && !windy) drain *= 0.82;
  if (me.kicking) drain += 4;
  if (eff < 2.6) drain -= 1.2;
  me.energy = clamp(me.energy - drain * DT, 0, s.perk === 'roller' ? 112 : 100);
  if (me.energy <= 0) me.bonk = true;
  else if (me.bonk && me.energy > 12) me.bonk = false;
  if (me.bonk && eff < 4.6) me.energy = Math.min(13, me.energy + 2.5 * DT);

  if (me.x >= race.len && me.finish === null) me.finish = s.t;

  for (const r of s.rivals) {
    const p = r.x / race.len;
    const rt = TERRAIN[terrainAt(race, r.x)].speed;
    let target = r.base * (rt === TERRAIN.wind.speed ? 0.95 : rt);
    if (r.surge) target *= 1 + r.surge * Math.sin(r.phase + p * 18);
    if (p > 0.85) target *= 1 + r.kick;
    r.v += (target - r.v) * Math.min(1, DT * 1.8);
    r.x += r.v * DT;
    if (r.x >= race.len && r.finish === null) r.finish = s.t;
  }
  if (me.finish !== null && s.t - me.finish > 2.2) s.over = true;
  if (s.t > 240) { s.over = true; }
}

export function place(s) {
  const { me } = s;
  let n = 1;
  for (const r of s.rivals) {
    if (me.finish !== null) { if (r.finish !== null && r.finish < me.finish) n++; }
    else if (r.finish !== null || r.x > me.x) n++;
  }
  return n;
}

export function shownTime(race, t) {
  return Math.max(0, t) * race.realTime / (race.len / CRUISE_SPEED);
}
export function shownDist(race, x) { return Math.min(race.shownM, x / race.len * race.shownM); }
export function fmtTime(sec) {
  const tenths = Math.round(sec * 10), m = Math.floor(tenths / 600);
  return `${m}:${((tenths - m * 600) / 10).toFixed(1).padStart(4, '0')}`;
}
