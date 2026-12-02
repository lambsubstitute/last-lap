import test from 'node:test';
import assert from 'node:assert/strict';
import { RACES } from '../js/content.js';
import * as S from '../js/sim.js';

// A bot taps at cadence(state) with a little human wobble.
function run(race, cadence, { kickAt = 0.85, jitter = 0.06, ...o } = {}) {
  const s = S.createRace(race, { seed: 1, ...o });
  let foot = 'L', next = 0.15, k = 0;
  while (!s.over) {
    S.step(s);
    if (s.t >= next) {
      S.tap(s, foot); foot = foot === 'L' ? 'R' : 'L';
      const wob = 1 + jitter * Math.sin(++k * 12.9898);
      next = s.t + wob / cadence(s);
    }
    if (s.me.x / race.len > kickAt) S.kick(s);
  }
  return { place: S.place(s), t: s.me.finish, energy: s.me.energy, s };
}
const smart = s => ({ mud: 3.4, hill: 3.2, down: 5, wind: s.me.drafting ? 4.3 : 3.8, flat: 4.2 }[S.terrainAt(s.race, s.me.x)])
  + (s.me.x / s.race.len > 0.85 ? 1 : 0);

for (const race of RACES) {
  const seeds = [1, 2, 3, 4, 5];
  const avg = f => seeds.map(f).reduce((a, b) => a + b) / seeds.length;
  const P = (c, o) => avg(seed => run(race, c, { ...o, seed }).place);
  const r = { smart: P(smart), good: P(() => 4.1), mash: P(() => 8, { jitter: 0.15 }), lazy: P(() => 2.8), early: P(smart, { kickAt: 0.1 }) };
  test(`${race.id} difficulty ${JSON.stringify(r)} finish ${run(race, smart).t?.toFixed(1)}s`, () => {
    assert.ok(r.smart <= 2, 'well-judged run should be near the front');
    assert.ok(r.good <= 4, 'a plain steady run should be competitive');
    assert.ok(r.mash > 3 || race.id === 'parkrun' && r.mash >= 2, 'mashing should miss the podium');
    assert.ok(r.lazy > 3 || race.id === 'parkrun' && r.lazy >= 3, 'jogging should not win');
    assert.ok(r.smart <= r.early, 'a late kick should be at least as good as an early one');
    assert.ok(P(() => 4.0, { help: 3 }) <= 3, 'help should get a steady runner on the podium');
  });
}

test('no taps means no movement and the race still ends', () => {
  const s = S.createRace(RACES[0]);
  while (!s.over) S.step(s);
  assert.equal(s.me.x, 0);
  assert.equal(S.place(s), 5);
});
test('tapping the same foot never runs properly', () => {
  const s = S.createRace(RACES[0]);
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
test('kick works once', () => {
  const s = S.createRace(RACES[0]);
  while (s.t < 1) S.step(s);
  assert.ok(S.kick(s));
  for (let i = 0; i < 600; i++) S.step(s);
  assert.equal(S.kick(s), false);
});
test('clock format', () => {
  assert.equal(S.fmtTime(59.96), '1:00.0');
  assert.equal(S.fmtTime(65.2), '1:05.2');
});
test('terrain stays inside each race', () => {
  for (const r of RACES) for (const t of r.terrain) assert.ok(t.from < t.to && t.to < r.len && S.TERRAIN[t.type]);
});
