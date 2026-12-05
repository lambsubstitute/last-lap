// The NES look: a small palette, hard pixels and a 3x5 pixel font.

// A subset of the NES (2C02) colours.
export const PAL = {
  black: '#000000', white: '#fcfcfc', grey: '#bcbcbc', dark: '#7c7c7c', ink: '#24188c',
  navy: '#0000bc', blue: '#0058f8', sky: '#3cbcfc', ice: '#a4e4fc', lilac: '#6888fc', violet: '#6844fc',
  green: '#00a800', lime: '#58d854', leaf: '#b8f818', forest: '#005800', teal: '#008888', aqua: '#00e8d8',
  red: '#f83800', crimson: '#a81000', maroon: '#881400', pink: '#e40058', rose: '#f878f8',
  orange: '#e45c10', peach: '#fca044', gold: '#f8b800', sand: '#fce0a8',
  olive: '#ac7c00', brown: '#503000', skin: '#fcbcb0', tan: '#f0d0b0', cocoa: '#a0522d', umber: '#5c3a21',
};
const RGB = Object.values(PAL).map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)));
const cache = new Map();

function nearest(r, g, b) {
  const key = (r << 16) | (g << 8) | b;
  let hit = cache.get(key);
  if (hit === undefined) {
    let best = 1e9;
    for (let i = 0; i < RGB.length; i++) {
      const [R, G, B] = RGB[i], d = (r - R) ** 2 * 3 + (g - G) ** 2 * 4 + (b - B) ** 2 * 2;
      if (d < best) { best = d; hit = i; }
    }
    if (cache.size > 50000) cache.clear();
    cache.set(key, hit);
  }
  return RGB[hit];
}
// Snaps every pixel to the palette, which also removes soft anti-aliased edges.
export function quantize(img) {
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const c = nearest(d[i], d[i + 1], d[i + 2]);
    d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255;
  }
  return img;
}

// 3x5 glyphs, rows top to bottom.
const G = {
  A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111',
  F: '111100110100100', G: '011100101101011', H: '101101111101101', I: '111010010010111', J: '001001001101010',
  K: '101101110101101', L: '100100100100111', M: '101111111101101', N: '110101101101101', O: '010101101101010',
  P: '110101110100100', Q: '010101101110011', R: '110101110101101', S: '011100010001110', T: '111010010010010',
  U: '101101101101111', V: '101101101101010', W: '101101111111101', X: '101101010101101', Y: '101101010010010',
  Z: '111001010100111', 0: '111101101101111', 1: '010110010010111', 2: '110001010100111', 3: '110001010001110',
  4: '101101111001001', 5: '111100110001110', 6: '011100111101111', 7: '111001010010010', 8: '111101111101111',
  9: '111101111001110', '.': '000000000000010', ',': '000000000010100', '!': '010010010000010', '?': '110001010000010',
  '-': '000000111000000', ':': '000010000010000', '%': '101001010100101', '/': '001001010100100', "'": '010010000000000',
  '·': '000000010000000', '(': '001010010010001', ')': '100010010010100', '▲': '000010111000000', '▼': '000111010000000',
  '+': '000010111010000', ' ': '000000000000000',
};
export const textWidth = (str, s = 1) => Math.max(0, String(str).length * 4 * s - s);

// align: 'left' | 'center' | 'right'. outline: colour drawn one pixel around each letter.
export function pxText(g, str, x, y, { col = PAL.white, s = 1, align = 'left', outline = null } = {}) {
  str = String(str).toUpperCase();
  let x0 = Math.round(x - (align === 'center' ? textWidth(str, s) / 2 : align === 'right' ? textWidth(str, s) : 0));
  y = Math.round(y);
  const pass = (c, ox, oy) => {
    g.fillStyle = c;
    for (let i = 0; i < str.length; i++) {
      const glyph = G[str[i]] ?? G['?'];
      for (let b = 0; b < 15; b++) if (glyph[b] === '1') g.fillRect(x0 + i * 4 * s + (b % 3) * s + ox, y + Math.floor(b / 3) * s + oy, s, s);
    }
  };
  if (outline) for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1], [1, -1], [-1, 1]]) pass(outline, ox * s, oy * s);
  pass(col, 0, 0);
}
