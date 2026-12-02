// All the personal and tunable content. Edit this file to change words or difficulty.
// Distances: `len` is how far the runner really moves in game metres.
// The HUD scales it up to `shownM` metres and a believable race clock.

export const DANIEL_LOOK = { skin: '#e8b48e', hair: '#5b4632', grey: '#a79f95' }; // placeholder: match to photos

export const ENDING = {
  title: 'Great Britain. Last lap. Done.',
  text: 'Daniel, the years go up and the watch keeps ticking, and you still lace up and go again. We are very proud of you. Happy Christmas!',
  sign: 'Made for Daniel, Christmas 2026',
};

// Rival pace: fraction of a well-judged steady run. `kick` is extra speed in the last 15%.
export const RACES = [
  {
    id: 'parkrun', name: 'Saturday Parkrun', tag: '5 km in the park', shownM: 5000, realTime: 1080, len: 330,
    vest: 'club', scene: 'park', terrain: [],
    blurb: 'A gentle start. Tap left, right, left, right. Steady feet save energy.',
    quip: 'You were only going to jog it. You always say that.',
    rivals: [
      { name: 'Buggy Dad', pace: 0.95, kick: 0.02, shirt: '#f2a541' },
      { name: 'Dog Walker', pace: 0.90, kick: 0.00, shirt: '#58a55c' },
      { name: 'Kev, 19', pace: 0.97, kick: -0.06, shirt: '#b04ac0' },
      { name: 'Tail Walker', pace: 0.74, kick: 0.00, shirt: '#e8e14a' },
    ],
  },
  {
    id: 'xc', name: 'County Cross Country', tag: '8 km of mud', shownM: 8000, realTime: 1860, len: 360,
    vest: 'club', scene: 'mud',
    terrain: [
      { type: 'mud', from: 70, to: 110 }, { type: 'hill', from: 140, to: 185 },
      { type: 'down', from: 185, to: 220 }, { type: 'mud', from: 260, to: 300 },
    ],
    blurb: 'Mud and hills punish fast feet. Ease off on them, then fly on the way down.',
    quip: 'One shoe is already missing. It is not yours. Yet.',
    rivals: [
      { name: 'Muddy Moira', pace: 0.955, kick: 0.00, shirt: '#8d5fd3' },
      { name: 'Fell Phil', pace: 0.94, kick: 0.02, shirt: '#3f8fd1' },
      { name: 'Spikes', pace: 0.97, kick: -0.04, shirt: '#e2574c' },
      { name: 'Clean Socks', pace: 0.91, kick: 0.00, shirt: '#f4f4f4' },
    ],
  },
  {
    id: 'road', name: 'The Windy 10K', tag: '10 km on the road', shownM: 10000, realTime: 2160, len: 390,
    vest: 'club', scene: 'road',
    terrain: [{ type: 'wind', from: 80, to: 190 }, { type: 'wind', from: 240, to: 310 }],
    blurb: 'Headwind! Tuck in just behind another runner and let them do the work.',
    quip: 'The wind is against you both ways. Nobody can explain it.',
    rivals: [
      { name: 'Big Baz', pace: 0.985, kick: -0.01, shirt: '#2f9e8f' },
      { name: 'Gadget Gary', pace: 0.97, kick: 0.02, shirt: '#ff8ad1' },
      { name: 'Carbon Chloe', pace: 0.995, kick: -0.03, shirt: '#b7e04a' },
      { name: 'Wind Breaker', pace: 0.95, kick: 0.00, shirt: '#e2574c' },
      { name: 'Banana Costume', pace: 0.90, kick: 0.04, shirt: '#ffe14d' },
    ],
  },
  {
    id: 'national', name: 'National Masters', tag: '1500 m on the track', shownM: 1500, realTime: 258, len: 400,
    vest: 'club', scene: 'track', terrain: [],
    blurb: 'Rivals surge, then fade. Do not chase every move. Save your kick for the home straight.',
    quip: 'The selectors are watching. So is your physio.',
    rivals: [
      { name: 'Surging Sid', pace: 0.975, kick: 0.00, surge: 0.10, shirt: '#e2574c' },
      { name: 'Metronome Mick', pace: 0.995, kick: 0.00, shirt: '#3f8fd1' },
      { name: 'Late Larry', pace: 0.965, kick: 0.15, shirt: '#58a55c' },
      { name: 'Just Turned 40', pace: 1.0, kick: 0.00, shirt: '#f2a541' },
      { name: 'Dodgy Knee Dean', pace: 0.94, kick: 0.00, shirt: '#8d5fd3' },
    ],
  },
  {
    id: 'final', name: 'The International Final', tag: '1500 m in the GB vest', shownM: 1500, realTime: 250, len: 430,
    vest: 'gb', scene: 'stadium', terrain: [{ type: 'wind', from: 130, to: 200 }, { type: 'wind', from: 300, to: 340 }],
    blurb: 'Wind on the back straight, fast finishers behind you. Draft, wait, then kick.',
    quip: 'You have pinned your number on four times. It is straight. Go.',
    rivals: [
      { name: 'France', pace: 0.995, kick: 0.03, surge: 0.06, shirt: '#2c4fb0' },
      { name: 'Germany', pace: 1.01, kick: 0.00, shirt: '#f4f4f4' },
      { name: 'Spain', pace: 0.975, kick: 0.15, shirt: '#e2574c' },
      { name: 'Australia', pace: 0.985, kick: 0.07, surge: 0.06, shirt: '#ffd23f' },
      { name: 'Ireland', pace: 0.965, kick: 0.04, shirt: '#58a55c' },
    ],
  },
];

export const PERKS = [
  { id: 'roller', name: 'Foam roller', text: 'More energy. Also, some shouting.' },
  { id: 'shoes', name: 'New shoes', text: 'A bit faster. Pair number 37.' },
  { id: 'warmup', name: 'Proper warm-up', text: 'Longer kick. The knees agree.' },
];

export const RESULT_LINES = {
  1: ['Gold! Act surprised.', 'First! The stopwatch has asked for a selfie.'],
  2: ['Silver! So close you could smell the winner.', 'Second, and first in the over-40s knees category.'],
  3: ['Bronze! Goes with everything.', 'Third. Podium is podium.'],
  0: ['Not today. Blame the shoes.', 'Good training run. That is the official story.'],
};
