// The 16-bit look: a richer palette, 15-bit colour (as on the SNES) and dark sprite outlines.

export const PAL = {
  black: '#101018', white: '#f8f8f8', grey: '#b0b8c8', dark: '#5a6070', ink: '#20284a',
  navy: '#1c2f8a', blue: '#2f78d8', sky: '#58b0f0', ice: '#c8ecff', lilac: '#8890e0', violet: '#5a48b8',
  green: '#3a9a48', lime: '#7cd060', leaf: '#b8e868', forest: '#1f5a30', teal: '#1f8a88', aqua: '#58d8d0',
  red: '#e84830', crimson: '#a82820', maroon: '#702018', pink: '#e04888', rose: '#f090c8',
  orange: '#e87028', peach: '#f8b070', gold: '#f8c830', sand: '#f0dca8',
  olive: '#8a7a28', brown: '#4a3018', skin: '#f4c0a0', tan: '#e8c8a0', cocoa: '#a86a40', umber: '#6a4428',
};

// 5 bits per colour channel, like the SNES: smooth gradients get gentle bands.
export function quantize(img) {
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    d[i] = (d[i] & 0xf8) | (d[i] >> 5); d[i + 1] = (d[i + 1] & 0xf8) | (d[i + 1] >> 5); d[i + 2] = (d[i + 2] & 0xf8) | (d[i + 2] >> 5); d[i + 3] = 255;
  }
  return img;
}

// Draws a sprite with a one-pixel dark outline, the way 16-bit sprites were drawn.
// draw(g) paints the sprite with its feet at (0, 0).
const tmp = typeof document !== 'undefined' ? [document.createElement('canvas'), document.createElement('canvas')] : [];
export function outlined(g, x, y, size, draw, col = PAL.black) {
  const w = Math.ceil(size * 2.6), h = Math.ceil(size * 1.9), ox = Math.round(w / 2), oy = Math.round(h * .78);
  const [a, b] = tmp;
  for (const c of tmp) if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
  const ga = a.getContext('2d'), gb = b.getContext('2d');
  ga.setTransform(1, 0, 0, 1, 0, 0); ga.clearRect(0, 0, w, h); ga.translate(ox, oy); draw(ga);
  gb.globalCompositeOperation = 'source-over'; gb.clearRect(0, 0, w, h);
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) gb.drawImage(a, dx, dy);
  gb.globalCompositeOperation = 'source-in'; gb.fillStyle = col; gb.fillRect(0, 0, w, h);
  const X = Math.round(x) - ox, Y = Math.round(y) - oy;
  g.drawImage(b, X, Y); g.drawImage(a, X, Y);
}
