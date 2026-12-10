// Layered brushstroke art in p5.js. Every stroke is a squircle of thin, wobbling strands.
// The same hash always gives the same picture.
//
// URL parameters:
//   theme   name of a theme in themes.js (default "original")
//   hash    0x... seed (default: random)
//   size    canvas size in pixels (default: the smaller window side)
//   params  JSON that overrides the theme, e.g. {"background":"#000","layers":[{"name":"star","weight":2}]}
//           Layers are matched by name; arrays inside a layer (palette, offset...) are replaced.

const query = new URLSearchParams(location.search);
const hash = query.get('hash') || randomHash();
const seed = parseInt(hash.slice(2, 10), 16);
const config = buildConfig(query.get('theme') || 'original', query.get('params'));

const D = Number(query.get('size')) || Math.min(window.innerWidth, window.innerHeight, 560);
const SIDES = [112, 160, 180];
const RADII = [[D / 60, D / 70, D / 90], [D / 34, D / 38, D / 40], [D / 22, D / 24, D / 26], [D / 10, D / 11, D / 12]];

function setup() {
  createCanvas(D, D);
  noLoop();
}

function draw() {
  randomSeed(seed);
  noiseSeed(seed);
  background(config.background);
  noFill();
  config.layers.forEach(drawLayer);
  window.artDone = true; // lets a headless renderer know when to take the screenshot
}

function drawLayer(layer) {
  const points = layerPoints(layer);
  const focus = layer.focus === 'random' ? [random(D), random(D * 1.5)] : layer.focus.map((v) => v * D);
  const palette = layer.palette.map(parseHex);

  const distances = points.map((p) => dist(p.x, p.y, focus[0], focus[1]));
  const dMin = Math.min(...distances);
  const dMax = Math.max(...distances);
  const percent = (d) => (dMax > dMin ? Math.round(((d - dMin) * 100) / (dMax - dMin)) : 0);

  points.forEach((p, i) => {
    const flow = atan2(p.y - focus[1], p.x - focus[0]);
    const angle = layer.angle === 'flow'
      ? (flow < 0 ? flow + TWO_PI : flow)
      : layer.angle.fixed + random(-layer.angle.jitter / 2, layer.angle.jitter / 2);
    const turn = -angle + QUARTER_PI;
    brushstroke(p.x + layer.offset[0] * D, p.y + layer.offset[1] * D, turn, percent(distances[i]), layer, palette);
  });
}

function brushstroke(x, y, turn, distPercent, layer, palette) {
  const radius = random(RADII[layer.radiusIndex]) * (layer.scale || 1);
  const sides = random(SIDES);
  const outline = [];
  for (let i = 0; i < sides; i++) {
    const a = map(i, 0, sides, -HALF_PI, TWO_PI - HALF_PI);
    const px = radius * cos(a);
    const py = radius * sin(-a * layer.aa);
    const sx = px * sqrt(1 - pow(py, 4) / pow(radius, 4)); // squircle
    const sy = py * sqrt(1 - pow(px, 4) / pow(radius, 4));
    outline.push({
      x: sx * cos(-turn) - sy * sin(-turn),
      y: sx * sin(-turn) + sy * cos(-turn),
    });
  }

  push();
  translate(x, y);
  strokeWeight((D / 400) * layer.weight);
  const far = Math.ceil(outline.length * 0.75);
  for (let i = 0; i < outline.length / 4; i++) {
    const a = outline[i];
    const b = outline[far - i];
    const start = wobble(nudge(a, b, turn), layer.squiggle);
    const end = wobble(nudge(b, a, turn), layer.squiggle);
    stroke(shade(random(palette), distPercent, layer.shift));
    beginShape();
    for (let j = 0; j <= 8; j++) {
      const p = wobble({ x: lerp(start.x, end.x, j / 8), y: lerp(start.y, end.y, j / 8) }, layer.squiggle);
      vertex(p.x, p.y);
    }
    endShape();
  }
  pop();
}

// Noise-based offset that makes strands wobble
function wobble(p, amount) {
  const n = map(noise(p.x * 0.1, p.y * 0.1), 0, 1, -amount, amount);
  return { x: p.x + n, y: p.y + n };
}

// Moves p1 about 1 px towards p2 and adds a small random jitter
function nudge(p1, p2, turn) {
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  const length = sqrt(dx * dx + dy * dy) * (1 + map(noise(p1.x, p1.y), 0, 1, -0.15, 0.15));
  const ratio = 1.1 / length;
  return {
    x: p1.x + dx * ratio + random(-2.25, 2.25) * 1.1 * cos(turn),
    y: p1.y + dy * ratio + random(-2.25, 2.25) * 1.1 * sin(turn),
  };
}

function layerPoints(layer) {
  if (layer.kind === 'rings') return ringPoints(D * layer.size, D * layer.size, layer.rings);
  if (layer.kind === 'ridge') return ridgePoints(layer);
  if (layer.kind === 'trees') return treePoints(layer);
  if (layer.kind === 'scatter') return scatterPoints(layer.area.map((v) => v * D), layer.count);
  return gridPoints(layer.area.map((v) => v * D), layer.spacing * D);
}

// Points below a noise-shaped skyline, e.g. hills or mountains
function ridgePoints({ base, amplitude, frequency, phase = 0, depth, spacing }) {
  const step = spacing * D;
  const points = [];
  for (let x = 0; x < D; x += step) {
    const n = 0.7 * noise((x / D) * frequency + phase) + 0.3 * noise((x / D) * frequency * 3 + phase + 10);
    const top = (base - amplitude * n) * D;
    for (let y = top; y < top + depth * D; y += step) points.push(createVector(x, y));
  }
  return points;
}

// Cone-shaped trees, drawn from the back (smallest y) to the front
function treePoints({ area: [x0, x1, y0, y1], count, height, spacing }) {
  const step = spacing * D;
  const trees = Array.from({ length: count }, () => ({
    x: random(x0, x1) * D,
    base: random(y0, y1) * D,
    h: height * D * random(0.7, 1.3),
  })).sort((a, b) => a.base - b.base);
  const points = [];
  for (const { x, base, h } of trees) {
    const rows = Math.max(3, Math.round(h / step));
    for (let r = 0; r < rows; r++) {
      const half = (r / (rows - 1)) * h * 0.28;
      const y = base - h + (r / (rows - 1)) * h;
      for (let px = x - half; px <= x + half; px += step) points.push(createVector(px, y));
    }
  }
  return points;
}

function scatterPoints([x0, x1, y0, y1], count) {
  return Array.from({ length: count }, () => createVector(random(x0, x1), random(y0, y1)));
}

function gridPoints([x0, x1, y0, y1], step) {
  const points = [];
  for (let x = x0; x < x1; x += step) {
    for (let y = y0; y < y1; y += step) points.push(createVector(x, y));
  }
  return points;
}

// Concentric ellipse rings around (0, 0), outermost ring last
function ringPoints(w, h, rings) {
  const points = [];
  const full = (w + h) / 2;
  for (let n = 1; n <= rings; n++) {
    const ring = (full / rings) * n;
    for (let a = 0; a < TAU; a += 1 / TAU) {
      points.unshift(createVector((cos(a) * (w - ring)) / 2, (sin(a) * (h - ring)) / 2));
    }
  }
  return points;
}

// Colours are [r, g, b, a] in 0-255
function parseHex(hex) {
  return [1, 3, 5, 7].map((i) => (hex.length > i ? parseInt(hex.slice(i, i + 2), 16) : 255));
}

// Shifts each channel by 2.55 * distance percent * factor, so strokes change colour away from the focus
function shade(color, distPercent, shift) {
  const [r, g, b, a] = ['r', 'g', 'b', 'a'].map((ch, i) => constrain(color[i] + 2.55 * distPercent * shift[ch], 0, 255));
  return `rgba(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)}, ${(a / 255).toFixed(3)})`;
}

function randomHash() {
  return '0x' + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
}

function buildConfig(themeName, overrideJson) {
  if (!THEMES[themeName]) throw new Error(`Unknown theme "${themeName}". Available: ${Object.keys(THEMES).join(', ')}`);
  const config = structuredClone(THEMES[themeName]);
  const override = overrideJson ? JSON.parse(overrideJson) : {};
  if (override.background) config.background = override.background;
  for (const patch of override.layers || []) {
    const layer = config.layers.find((l) => l.name === patch.name);
    if (layer) Object.assign(layer, patch);
    else config.layers.push(patch);
  }
  // Presents are drawn last, in list order, so later ones stack on top of earlier ones
  (override.presents || []).forEach((p, i) => config.layers.push(...presentLayers(p, i)));
  return config;
}

// A present is {x, y, w, h, color, ribbon} in canvas fractions; x, y is the top-left corner
function presentLayers({ x, y, w, h, color, ribbon = '#F2C14E' }, i) {
  const rect = (name, area, hex, radiusIndex = 0) => ({
    name: `present${i}_${name}`, area, spacing: 1 / 110, focus: [x + w / 2, y + h / 2],
    angle: { fixed: 1.57, jitter: 0.2 }, offset: [0, 0], radiusIndex, squiggle: 0.8, weight: 1, aa: -1,
    palette: [hex + 'FF', hex + 'E6', hex + 'FF'], shift: { r: -0.2, g: -0.2, b: -0.2, a: 0 },
  });
  const rw = w * 0.16;
  const rh = h * 0.16;
  return [
    rect('box', [x, x + w, y, y + h], color),
    rect('ribbon_v', [x + (w - rw) / 2, x + (w + rw) / 2, y, y + h], ribbon),
    rect('ribbon_h', [x, x + w, y + (h - rh) / 2, y + (h + rh) / 2], ribbon),
    rect('bow', [x + w * 0.38, x + w * 0.62, y - h * 0.12, y + h * 0.04], ribbon),
  ];
}
