// Race rules. No page code in here, so tests can run it in Node.
// A race is one or more legs (swim, bike, run) laid end to end on one line of game metres.
export const DT = 1 / 60;
export const CRUISE = 4;           // taps per second of a well-judged effort
export const CRUISE_SPEED = 6.6;   // game metres per second running at that cadence
export const AIR = 0.55;           // seconds in the air after a jump
const COUNTDOWN = 3;
const TRANS_LEN = { bike: 7, run: 5 };   // transition zone at the start of a leg
const TRANS_SPEED = 3.2;

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
}

export const SPORT = {
  run: { speed: 1, drain: 1 },
  swim: { speed: 0.42, drain: 1.1 },
  bike: { speed: 1.9, drain: 0.7 },
};
export const TERRAIN = {
  flat: { speed: 1, drain: 1 },
  mud: { speed: 0.76, drain: 1.6 },
  hill: { speed: 0.8, drain: 1.75 },
  down: { speed: 1.12, drain: 0.6 },
  wind: { speed: 0.9, drain: 1.45 },
};

// Fills in where each leg starts and ends.
export function layout(race) {
  if (race._legs) return race._legs;
  let from = 0;
  const legs = race.legs.map((l, i) => {
    const leg = { ...l, i, from, to: from + l.len };
    from = leg.to;
    return leg;
  });
  Object.defineProperty(race, '_legs', { value: legs });
  return legs;
}
export const raceLen = race => layout(race).at(-1).to;
export function legAt(race, x) {
  const legs = layout(race);
  return legs.find(l => x < l.to) ?? legs.at(-1);
}
export function terrainAt(race, x) {
  return (race.terrain ?? []).find(t => x >= t.from && x < t.to)?.type ?? 'flat';
}
export function inTransition(race, x) {
  const leg = legAt(race, x);
  return leg.i > 0 && x < leg.from + (TRANS_LEN[leg.sport] ?? 0);
}
export function cruiseTime(race) {
  return layout(race).reduce((t, l) => t + l.len / (CRUISE_SPEED * SPORT[l.sport].speed), 0);
}
// Pace multiplier for terrain. Headwind is beaten by tucking in behind someone (not allowed on the bike).
function terrainSpeed(race, x, sheltered) {
  const t = terrainAt(race, x);
  return t === 'wind' && sheltered ? 1 : TERRAIN[t].speed;
}

// help: 0 to 3. Goes up after failed tries so nobody gets stuck.
export function createRace(race, { perk = null, help = 0, seed = 1 } = {}) {
  const rand = rng(seed * 7919 + 13);
  return {
    race, perk, t: -COUNTDOWN, over: false, len: raceLen(race),
    drainK: 78 / cruiseTime(race) * (1 - help * 0.06),
    me: {
      x: 0, v: 0, energy: perk === 'roller' ? 112 : 100, cad: 0, rhythm: 0.5, foot: null, tapT: null, avg: 0.25,
      bonk: false, drafting: false, stumble: 0, air: 0, jumpT: -9, trips: 0, dived: false,
      draftT: 0, hold: 0, penalties: 0, falseStart: 0, finish: null, steps: 0,
    },
    rivals: race.rivals.map((r, i) => ({
      ...r, i, x: 0, v: 0, finish: null, air: 0, stumble: 0,
      base: CRUISE_SPEED * (r.pace + (rand() - 0.5) * 0.012) * (1 - help * 0.02),
      phase: rand() * 6.28,
      clumsy: Math.min(0.25, (r.clumsy ?? 0.06) + help * 0.03),
      rand: rng(seed * 31 + i * 977),
    })),
  };
}

export function tap(s, foot) {
  const me = s.me;
  if (me.finish !== null) return 'done';
  if (s.t < 0) {                      // jumped the gun
    if (s.t > -1 && !me.falseStart) { me.falseStart = 0.7; return 'false'; }
    return 'wait';
  }
  if (s.t < me.falseStart || me.hold > 0) return 'wait';
  if (me.foot === foot) {             // same side twice
    me.rhythm *= 0.6; me.v *= 0.93; me.stumble = Math.max(me.stumble, 0.35);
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

// The one action button: dive off the start in a swim, otherwise jump (or hop the bike).
export function jump(s) {
  const me = s.me;
  if (me.finish !== null || me.hold > 0) return false;
  const leg = legAt(s.race, me.x);
  if (leg.sport === 'swim') {
    if (!me.dived && s.t >= 0 && s.t < 0.6) { me.dived = true; me.x += 1.6; me.v = Math.max(me.v, 2.5); return 'dive'; }
    return false;
  }
  if (s.t < 0 || me.air > 0 || s.t - me.jumpT < AIR + 0.15 || inTransition(s.race, me.x)) return false;
  me.air = AIR; me.jumpT = s.t; me.energy = Math.max(0, me.energy - 0.8);
  return 'jump';
}

function obstaclesPassed(race, from, to) {
  return (race.obstacles ?? []).filter(o => o.x > from && o.x <= to);
}

export function step(s) {
  const events = s.events = [];
  if (s.over) return;
  s.t += DT;
  if (s.t < 0) return;
  const { race, me } = s;

  const leg = legAt(race, me.x), sport = SPORT[leg.sport];
  const trans = inTransition(race, me.x);
  const ter = TERRAIN[terrainAt(race, me.x)];
  const windy = ter === TERRAIN.wind;
  const ahead = s.rivals.find(r => r.x - me.x > 0.5 && r.x - me.x < 3 * Math.sqrt(sport.speed));
  me.drafting = !!ahead && !trans;
  const passing = ahead && me.v > ahead.v + 0.8;   // overtaking is allowed

  // no drafting on the bike: stay in the zone too long and serve a short penalty
  if (leg.sport === 'bike' && me.drafting && !passing && me.finish === null) {
    me.draftT += DT;
    if (me.draftT > 0.4 && me.draftT - DT <= 0.4) events.push('draftWarn');
    if (me.draftT > 2) { me.draftT = 0; me.hold = 0.8; me.penalties++; events.push('penalty'); }
  } else me.draftT = Math.max(0, me.draftT - DT * 2);
  const sheltered = me.drafting && leg.sport !== 'bike';

  // cadence comes from the average gap, and dies away when the taps stop
  let cad = me.tapT === null || me.steps < 2 ? (me.steps ? 2 : 0) : 1 / me.avg;
  if (me.tapT !== null) {
    const idle = s.t - me.tapT;
    if (idle > me.avg * 1.6) cad *= clamp(1 - (idle - me.avg * 1.6) * 1.6, 0, 1);
  }
  me.cad = cad;
  me.stumble = Math.max(0, me.stumble - DT);
  me.air = Math.max(0, me.air - DT);

  const eff = Math.min(cad, 7);       // faster than 7 taps a second gains nothing
  let target;
  if (me.hold > 0) { me.hold -= DT; target = 0; }
  else if (trans) target = me.finish === null ? TRANS_SPEED : 0;
  else {
    target = eff < 0.3 ? 0 : (3 + 0.9 * (me.bonk ? Math.min(eff, 3) : eff)) * (0.86 + 0.14 * me.rhythm);
    target *= sport.speed * terrainSpeed(race, me.x, sheltered);
    if (s.perk === 'shoes') target *= 1.025;
    if (me.bonk) target *= 0.68;
    if (me.stumble > 0.4) target *= 0.35;   // tripped
  }
  me.v += (target - me.v) * Math.min(1, DT * (trans ? 6 : 2.2));
  const before = me.x;
  me.x += me.v * DT;
  if (me.finish === null) for (const o of obstaclesPassed(race, before, me.x)) {
    if (me.air > 0) { events.push('cleared'); continue; }
    me.v *= 0.35; me.stumble = 0.9; me.trips++; me.energy = Math.max(0, me.energy - 3); events.push('trip');
  }

  let drain = trans ? 0 : s.drainK * Math.pow(eff / CRUISE, 3) * sport.drain;
  drain *= windy && sheltered ? 0.8 : ter.drain;
  if (me.drafting && !windy && leg.sport !== 'bike') drain *= 0.82;
  if (eff < 2.6 || trans) drain -= 1.2;
  me.energy = clamp(me.energy - drain * DT, 0, s.perk === 'roller' ? 112 : 100);
  if (me.energy <= 0) me.bonk = true;
  else if (me.bonk && me.energy > 12) me.bonk = false;
  if (me.bonk && eff < 4.6) me.energy = Math.min(13, me.energy + (s.perk === 'gel' ? 5 : 2.5) * DT);

  if (me.x >= s.len && me.finish === null) me.finish = s.t;

  for (const r of s.rivals) {
    const p = r.x / s.len, rl = legAt(race, r.x);
    r.air = Math.max(0, r.air - DT); r.stumble = Math.max(0, r.stumble - DT);
    let target;
    if (inTransition(race, r.x)) target = TRANS_SPEED;
    else {
      target = r.base * SPORT[rl.sport].speed * (r[rl.sport] ?? 1);
      target *= terrainAt(race, r.x) === 'wind' ? 0.95 : TERRAIN[terrainAt(race, r.x)].speed;
      if (r.surge) target *= 1 + r.surge * Math.sin(r.phase + p * 18);
      if (p > 0.85) target *= 1 + r.kick;
      if (r.stumble > 0.4) target *= 0.35;
    }
    r.v += (target - r.v) * Math.min(1, DT * 1.8);
    const was = r.x;
    // rivals jump in good time, and now and then misjudge it
    const next = (race.obstacles ?? []).find(o => o.x > r.x);
    if (next && r.judged !== next.x && next.x - r.x < r.v * AIR * 0.5) {
      r.judged = next.x;
      if (r.rand() >= r.clumsy) r.air = AIR;
    }
    r.x += r.v * DT;
    for (const _ of obstaclesPassed(race, was, r.x)) {
      if (r.air <= 0 && r.finish === null) { r.v *= 0.35; r.stumble = 0.9; }
    }
    if (r.x >= s.len && r.finish === null) r.finish = s.t;
  }
  if (me.finish !== null && s.t - me.finish > 2.2) s.over = true;
  if (s.t > 240) s.over = true;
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
  return Math.max(0, t) * race.realTime / cruiseTime(race);
}
// Distance through the current leg, in real metres.
export function shownDist(race, x) {
  const leg = legAt(race, x);
  return { leg, m: clamp((x - leg.from) / leg.len, 0, 1) * leg.shownM };
}
export function fmtTime(sec) {
  if (sec >= 3600) {
    const t = Math.round(sec), h = Math.floor(t / 3600), m = Math.floor(t / 60) % 60;
    return `${h}:${String(m).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
  }
  const tenths = Math.round(sec * 10), m = Math.floor(tenths / 600);
  return `${m}:${((tenths - m * 600) / 10).toFixed(1).padStart(4, '0')}`;
}
