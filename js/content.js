// All the personal and tunable content. Edit this file to change words or difficulty.
// Each race is a list of legs. `len` is game metres (how far the runner really moves);
// `shownM` is the real distance the HUD shows. `realTime` sets the believable race clock.
// Terrain and obstacles use game metres from the start of the whole race.

export const DANIEL_LOOK = { skin: '#e8b48e', hair: '#5b4632', grey: '#a79f95' }; // placeholder: match to photos

export const ENDING = {
  title: 'Great Britain. Swim, bike, run. Done.',
  text: 'Daniel, the years go up and the watch keeps ticking, and you still lace up, clip in and go again. We are very proud of you. Happy Christmas!',
  sign: 'Made for Daniel, Christmas 2026',
};

// Rival pace: fraction of a well-judged steady effort. swim/bike/run: how good they are at each.
// kick: extra speed in the last 15%. clumsy: chance of clipping each obstacle.
export const RACES = [
  {
    id: 'parkrun', name: 'Saturday Parkrun', tag: '5 km in the park', realTime: 1080,
    legs: [{ sport: 'run', len: 330, shownM: 5000 }], scene: 'park', vest: 'club',
    obstacles: [
      { x: 45, type: 'puddle' }, { x: 95, type: 'dog' }, { x: 150, type: 'root' },
      { x: 205, type: 'puddle' }, { x: 255, type: 'cone' }, { x: 300, type: 'root' },
    ],
    blurb: 'Tap left, right, left, right. Steady feet save energy. Press JUMP to hop over puddles, roots and the odd dog.',
    quip: 'You were only going to jog it. You always say that.',
    rivals: [
      { name: 'Buggy Dad', pace: 0.95, kick: 0.02, shirt: '#f2a541' },
      { name: 'Dog Walker', pace: 0.90, kick: 0.00, shirt: '#58a55c' },
      { name: 'Kev, 19', pace: 0.97, kick: -0.06, shirt: '#b04ac0', clumsy: 0.2 },
      { name: 'Tail Walker', pace: 0.74, kick: 0.00, shirt: '#e8e14a' },
    ],
  },
  {
    id: 'xc', name: 'County Cross Country', tag: '8 km of mud', realTime: 1860,
    legs: [{ sport: 'run', len: 360, shownM: 8000 }], scene: 'mud', vest: 'club',
    terrain: [
      { type: 'mud', from: 70, to: 110 }, { type: 'hill', from: 140, to: 185 },
      { type: 'down', from: 185, to: 220 }, { type: 'mud', from: 260, to: 300 },
    ],
    obstacles: [{ x: 55, type: 'log' }, { x: 125, type: 'log' }, { x: 235, type: 'ditch' }, { x: 320, type: 'log' }],
    blurb: 'Mud and hills punish fast feet. Ease off on them, fly on the way down, and jump the logs.',
    quip: 'One shoe is already missing. It is not yours. Yet.',
    rivals: [
      { name: 'Muddy Moira', pace: 0.955, kick: 0.00, shirt: '#8d5fd3' },
      { name: 'Fell Phil', pace: 0.94, kick: 0.02, shirt: '#3f8fd1', clumsy: 0.02 },
      { name: 'Spikes', pace: 0.97, kick: -0.04, shirt: '#e2574c', clumsy: 0.15 },
      { name: 'Clean Socks', pace: 0.91, kick: 0.00, shirt: '#f4f4f4' },
    ],
  },
  {
    id: 'masters', name: 'European Masters 1500', tag: '1500 m in the GB vest', realTime: 258,
    legs: [{ sport: 'run', len: 400, shownM: 1500 }], scene: 'stadium', vest: 'gb',
    blurb: 'Your old event. Rivals surge, then fade. Do not chase every move. Save some puff and tap faster down the home straight.',
    quip: 'The selectors picked you. So did your physio.',
    rivals: [
      { name: 'France', pace: 0.975, kick: 0.00, surge: 0.10, shirt: '#2c4fb0' },
      { name: 'Germany', pace: 0.995, kick: 0.00, shirt: '#f4f4f4' },
      { name: 'Spain', pace: 0.965, kick: 0.15, shirt: '#e2574c' },
      { name: 'Ireland', pace: 1.0, kick: 0.00, shirt: '#58a55c' },
      { name: 'Belgium', pace: 0.94, kick: 0.00, shirt: '#ffd23f' },
    ],
  },
  {
    id: 'sprint', name: 'Lakeside Sprint Triathlon', tag: '750 m swim · 20 km bike · 5 km run', realTime: 4260,
    legs: [{ sport: 'swim', len: 42, shownM: 750 }, { sport: 'bike', len: 313, shownM: 20000 }, { sport: 'run', len: 145, shownM: 5000 }],
    scene: 'park', vest: 'tri',
    terrain: [{ type: 'hill', from: 130, to: 175 }, { type: 'down', from: 175, to: 215 }],
    obstacles: [
      { x: 95, type: 'pothole' }, { x: 230, type: 'pothole' }, { x: 300, type: 'pothole' },
      { x: 400, type: 'cone' }, { x: 450, type: 'kerb' },
    ],
    blurb: 'Swim, bike, run! Tap to stroke, pedal and run. JUMP off the start to dive in, hop potholes on the bike, and NO drafting behind other bikes.',
    quip: 'You have practised the wetsuit removal. It went badly.',
    rivals: [
      { name: 'Swimmer Sue', pace: 0.99, swim: 1.12, bike: 0.95, run: 0.97, kick: 0.0, shirt: '#3f8fd1' },
      { name: 'Bike Bob', pace: 0.99, swim: 0.92, bike: 1.07, run: 0.95, kick: 0.0, shirt: '#e2574c' },
      { name: 'Running Raj', pace: 0.98, swim: 0.94, bike: 0.96, run: 1.1, kick: 0.05, shirt: '#58a55c' },
      { name: 'All The Gear', pace: 0.94, kick: 0.0, shirt: '#ff8ad1', clumsy: 0.2 },
    ],
  },
  {
    id: 'final', name: 'Age-Group Triathlon Final', tag: '1500 m swim · 40 km bike · 10 km run, for GB', realTime: 7860,
    legs: [{ sport: 'swim', len: 50, shownM: 1500 }, { sport: 'bike', len: 350, shownM: 40000 }, { sport: 'run', len: 170, shownM: 10000 }],
    scene: 'stadium', vest: 'gb',
    terrain: [{ type: 'wind', from: 90, to: 170 }, { type: 'hill', from: 230, to: 270 }, { type: 'down', from: 270, to: 310 }],
    obstacles: [
      { x: 120, type: 'pothole' }, { x: 200, type: 'pothole' }, { x: 320, type: 'pothole' },
      { x: 430, type: 'hurdle' }, { x: 490, type: 'hurdle' }, { x: 540, type: 'hurdle' },
    ],
    blurb: 'Everything at once. A headwind on the bike you cannot hide from, hurdles on the run, and fast finishers behind you.',
    quip: 'GB on your tri suit. Number on straight. Goggles on your head, again.',
    rivals: [
      { name: 'France', pace: 0.97, swim: 1.1, bike: 0.98, run: 0.97, kick: 0.03, shirt: '#2c4fb0' },
      { name: 'Germany', pace: 0.975, swim: 0.95, bike: 1.07, run: 0.96, kick: 0.0, shirt: '#f4f4f4' },
      { name: 'Spain', pace: 0.96, swim: 0.95, bike: 0.97, run: 1.08, kick: 0.12, shirt: '#e2574c' },
      { name: 'Australia', pace: 0.97, swim: 1.05, bike: 1.0, run: 0.98, kick: 0.05, surge: 0.05, shirt: '#ffd23f' },
      { name: 'New Zealand', pace: 0.945, kick: 0.04, shirt: '#222' },
    ],
  },
];

export const PERKS = [
  { id: 'roller', name: 'Foam roller', text: 'More energy. Also, some shouting.' },
  { id: 'shoes', name: 'New shoes', text: 'A bit faster. Pair number 37.' },
  { id: 'gel', name: 'Energy gel', text: 'Bounce back faster when out of puff.' },
];

export const RESULT_LINES = {
  1: ['Gold! Act surprised.', 'First! The stopwatch has asked for a selfie.'],
  2: ['Silver! So close you could smell the winner.', 'Second, and first in the over-40s knees category.'],
  3: ['Bronze! Goes with everything.', 'Third. Podium is podium.'],
  0: ['Not today. Blame the shoes.', 'Good training run. That is the official story.'],
};
