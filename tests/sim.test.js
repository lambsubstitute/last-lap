import test from 'node:test';
import assert from 'node:assert/strict';
import { RACES } from '../js/content.js';
import * as S from '../js/sim.js';

// A test player taps at cadence(state) with a little human wobble, and jumps when told to.
function run(race, cadence, { jumps = true, early = 0.3, jitter = 0.06, ...o } = {}) {
  const s = S.createRace(race, { seed: 1, ...o });
  let foot = 'L', next = 0.15, k = 0;
  while (!s.over) {
    S.step(s);
    if (s.t >= next) {
      S.tap(s, foot); foot = foot === 'L' ? 'R' : 'L';
      next = s.t + (1 + jitter * Math.sin(++k * 12.9898)) / cadence(s);
    }
    if (s.t >= 0 && s.t < 0.1) S.jump(s);                  // dive
    const ob = (race.obstacles ?? []).find(o => o.x > s.me.x);
    if (jumps && ob && ob.x - s.me.x < s.me.v * early) S.jump(s);
  }
  return { place: S.place(s), t: s.me.finish, s };
}
const smart = s => {
  const { me, race } = s, leg = S.legAt(race, me.x), ter = S.terrainAt(race, me.x);
  let c = { mud: 3.4, hill: 3.2, down: 5, wind: me.drafting && leg.sport !== 'bike' ? 4.3 : 3.8, flat: 4.2 }[ter];
  if (me.x / s.len > 0.85) c += 1;
  if (leg.sport === 'bike' && me.drafting) c += 1.5;   // go past, never sit behind
  return c;
};

for (const race of RACES) {
  const seeds = [1, 2, 3, 4, 5];
  const P = (c, o) => seeds.map(seed => run(race, c, { ...o, seed }).place).reduce((a, b) => a + b) / seeds.length;
  const r = { smart: P(smart), good: P(() => 4.1), mash: P(() => 8, { jitter: 0.15 }), lazy: P(() => 2.8), noJump: P(smart, { jumps: false }) };
  const one = run(race, smart);
  test(`${race.id} ${JSON.stringify(r)} ${one.t?.toFixed(1)}s trips ${one.s.me.trips} penalties ${one.s.me.penalties}`, () => {
    assert.ok(r.smart <= 2, 'well-judged run should be near the front');
    assert.ok(r.good <= (race.id === 'final' ? 5 : 4), 'a plain steady run should be competitive');
    if (race.id === 'final') assert.ok(P(() => 4.3) <= 3, 'a slightly braver steady run reaches the podium');
    assert.ok(r.mash > 3 || race.id === 'parkrun' && r.mash >= 2, 'mashing should miss the podium');
    assert.ok(r.lazy > 3 || race.id === 'parkrun' && r.lazy >= 3, 'jogging should not win');
    if (race.obstacles?.length >= 4) assert.ok(r.noJump > r.smart, 'never jumping should cost places');
    assert.equal(one.s.me.trips, 0, 'well-timed jumps clear everything');
    assert.ok(P(() => 4.0, { help: 3 }) <= 3, 'help should get a steady runner on the podium');
    assert.ok(one.t > 40 && one.t < 95, 'a race lasts about a minute');
  });
}

test('legs join end to end and transitions sit at the start of later legs', () => {
  const race = RACES.find(r => r.id === 'sprint'), legs = S.layout(race);
  assert.deepEqual(legs.map(l => [l.from, l.to]), [[0, 42], [42, 355], [355, 500]]);
  assert.equal(S.legAt(race, 41.9).sport, 'swim');
  assert.equal(S.legAt(race, 42).sport, 'bike');
  assert.ok(S.inTransition(race, 44) && !S.inTransition(race, 60) && !S.inTransition(race, 10));
  assert.equal(S.shownDist(race, 42 + 313 / 2).m, 10000);
});
test('no taps means no movement and the race still ends', () => {
  const s = S.createRace(RACES[0]);
  while (!s.over) S.step(s);
  assert.equal(s.me.x, 0);
  assert.equal(S.place(s), 5);
});
test('tapping the same side never runs properly', () => {
  const s = S.createRace(RACES[2]);
  for (let i = 0; i < 1800; i++) { S.step(s); if (i % 15 === 0) S.tap(s, 'L'); }
  assert.ok(s.me.x < 60, `${s.me.x}`);
});
test('jumping the gun costs a short wait', () => {
  const s = S.createRace(RACES[0]);
  for (let i = 0; i < 150; i++) S.step(s);
  assert.equal(S.tap(s, 'L'), 'false');
  while (s.t < 0.3) S.step(s);
  assert.equal(S.tap(s, 'L'), 'wait');
  while (s.t < 0.8) S.step(s);
  assert.equal(S.tap(s, 'L'), 'step');
});
test('jump: one at a time, none in the water, a dive only at the start', () => {
  const s = S.createRace(RACES[0]);
  while (s.t < 1) S.step(s);
  assert.equal(S.jump(s), 'jump');
  assert.equal(S.jump(s), false);
  for (let i = 0; i < 60; i++) S.step(s);
  assert.equal(S.jump(s), 'jump');
  const w = S.createRace(RACES[3]);
  while (w.t < 0.1) S.step(w);
  assert.equal(S.jump(w), 'dive');
  assert.equal(S.jump(w), false);
  const late = S.createRace(RACES[3]);
  while (late.t < 1) S.step(late);
  assert.equal(S.jump(late), false);
});
test('hitting an obstacle trips you; jumping clears it', () => {
  const race = { legs: [{ sport: 'run', len: 100, shownM: 100 }], obstacles: [{ x: 3, type: 'log' }], rivals: [], realTime: 60 };
  for (const hop of [false, true]) {
    const s = S.createRace(race);
    while (s.t < 0) S.step(s);
    s.me.v = 6; s.me.x = 0;
    if (hop) S.jump(s);
    for (let i = 0; i < 40; i++) { s.me.v = Math.max(s.me.v, 6); S.step(s); }
    assert.equal(s.me.trips, hop ? 0 : 1);
  }
});
test('sitting behind a bike earns a penalty', () => {
  const race = RACES.find(r => r.id === 'sprint');
  const s = S.createRace(race);
  while (s.t < 0) S.step(s);
  let seen = [];
  for (let i = 0; i < 200; i++) { s.me.x = 120; s.rivals[0].x = 122; S.step(s); seen.push(...s.events); }
  assert.ok(seen.includes('draftWarn') && seen.includes('penalty'));
  assert.ok(s.me.penalties >= 1);
});
test('clock format', () => {
  assert.equal(S.fmtTime(59.96), '1:00.0');
  assert.equal(S.fmtTime(65.2), '1:05.2');
  assert.equal(S.fmtTime(4262.4), '1:11:02');
});
test('content stays inside each race', () => {
  for (const r of RACES) {
    const len = S.raceLen(r);
    for (const t of r.terrain ?? []) assert.ok(t.from < t.to && t.to < len && S.TERRAIN[t.type], r.id);
    for (const o of r.obstacles ?? []) {
      assert.ok(o.x > 0 && o.x < len, r.id);
      assert.notEqual(S.legAt(r, o.x).sport, 'swim', 'nothing to jump in the water');
      assert.ok(!S.inTransition(r, o.x - 1) && !S.inTransition(r, o.x), 'no obstacles in transitions');
    }
  }
});
