// Themes describe the picture as data, so it can be changed without touching the drawing code.
//
// Layer fields (sizes are fractions of the canvas size D):
//   kind        "grid" (default), "rings", "ridge", "trees" or "scatter"
//   area        grid, scatter: [x0, x1, y0, y1]
//   spacing     grid, ridge: distance between brushstrokes
//   size, rings rings: ellipse size and number of rings
//   base, amplitude, frequency, phase, depth
//               ridge: skyline at y = base - amplitude * noise, filled down by depth
//   count       scatter, trees: number of brushstrokes / trees
//   height      trees: tree height (area gives where the tree bases are)
//   scale       optional multiplier for the brush radius (default 1)
//   focus       [x, y] reference point for angles and distances, or "random"
//   angle       "flow" (strokes follow the focus) or { fixed: radians, jitter: radians }
//   offset      [x, y] translation of the whole layer
//   radiusIndex 0-3, brush size (3 = largest)
//   squiggle    noise wobble of the strands, in pixels
//   weight      stroke weight relative to D/400
//   aa          strand angle: -1 radial, 1 tangential
//   palette     hex colours (#RRGGBB or #RRGGBBAA)
//   shift       colour change per percent of distance from focus, per channel (r, g, b, a)
const THEMES = {
  original: {
    background: '#DCDCDC',
    layers: [
      {
        name: 'sky', area: [0, 1, 0, 0.5], spacing: 1 / 85, focus: 'random', angle: 'flow',
        offset: [0, 0], radiusIndex: 3, squiggle: 2.9, weight: 1.1, aa: -1,
        palette: ['#4EA2E2FF', '#51A9EDFF', '#519FDAFF', '#459ADBFF', '#4B98D3FF', '#569DD3FF'],
        shift: { r: 1, g: 0, b: -0.5, a: -0.8 },
      },
      {
        name: 'ground', area: [0, 1, 0, 0.5], spacing: 4 / 85, focus: [0.5, 2.15], angle: 'flow',
        offset: [0, 0.5], radiusIndex: 3, squiggle: 2.9, weight: 1.1, aa: -1,
        palette: ['#8B6A07FF', '#E6BC29FF', '#CB9B34FF', '#EDC1A6FF', '#C5B3A4FF'],
        shift: { r: 1, g: 0, b: -0.5, a: -0.8 },
      },
      {
        name: 'strands', area: [0, 1, 0, 0.5], spacing: 0.115, focus: [0.5, 2.15],
        angle: { fixed: 1.3708, jitter: 0.05 },
        offset: [0.5, 0.5], radiusIndex: 3, squiggle: 2.9, weight: 1, aa: 1,
        palette: ['#F7A15BFF', '#E8D4C0FF', '#C39F5FFF', '#F7F4CCFF', '#F4E16BFF'],
        shift: { r: 1, g: 0, b: -0.5, a: -0.8 },
      },
      {
        name: 'sun', kind: 'rings', size: 0.5, rings: 5, focus: [0, 0], angle: 'flow',
        offset: [0.9, 0.1], radiusIndex: 2, squiggle: 2.9, weight: 1.1, aa: 1.1,
        palette: ['#F7A15BFF', '#E8D4C0FF', '#C39F5FFF', '#F7F4CCFF', '#F4E16BFF'],
        shift: { r: 1, g: 0, b: -0.5, a: -0.8 },
      },
    ],
  },

  christmas: {
    background: '#0B1D33',
    layers: [
      {
        name: 'sky', area: [0, 1, 0, 0.5], spacing: 1 / 85, focus: 'random', angle: 'flow',
        offset: [0, 0], radiusIndex: 3, squiggle: 2.9, weight: 1.1, aa: -1,
        palette: ['#0B1D33FF', '#12305AFF', '#1B3A6BFF', '#0F2744FF', '#274472FF'],
        shift: { r: 0.15, g: 0.1, b: 0, a: -0.5 },
      },
      {
        name: 'ground', area: [0, 1, 0, 0.5], spacing: 4 / 85, focus: [0.5, 2.15], angle: 'flow',
        offset: [0, 0.5], radiusIndex: 3, squiggle: 2.9, weight: 1.1, aa: -1,
        palette: ['#0B5D2AFF', '#146B3AFF', '#1E7F45FF', '#0A4A22FF', '#2E8B57FF'],
        shift: { r: 0.2, g: 0.2, b: 0.1, a: -0.4 },
      },
      {
        name: 'strands', area: [0, 1, 0, 0.5], spacing: 0.115, focus: [0.5, 2.15],
        angle: { fixed: 1.3708, jitter: 0.05 },
        offset: [0.5, 0.5], radiusIndex: 3, squiggle: 2.9, weight: 1, aa: 1,
        palette: ['#C1121FFF', '#E63946FF', '#FFFFFFFF', '#F1FAEEFF', '#D4AF37FF'],
        shift: { r: 0, g: 0, b: 0, a: -0.3 },
      },
      {
        name: 'star', kind: 'rings', size: 0.5, rings: 5, focus: [0, 0], angle: 'flow',
        offset: [0.9, 0.1], radiusIndex: 2, squiggle: 2.9, weight: 1.1, aa: 1.1,
        palette: ['#FFD700FF', '#FFE066FF', '#F4C430FF', '#FFF3B0FF', '#FFFFFFFF'],
        shift: { r: 0, g: 0, b: 0, a: -0.2 },
      },
    ],
  },

  // A small sun settling behind mountains, dark sky tinted by the sun, snowy foreground
  winter_dusk: {
    background: '#0A1128',
    layers: [
      {
        name: 'sky', area: [0, 1, 0, 0.62], spacing: 1 / 70, focus: [0.62, 0.52], angle: 'flow',
        offset: [0, 0], radiusIndex: 3, squiggle: 2.9, weight: 1.1, aa: -1,
        palette: ['#0A1128FF', '#101A3AFF', '#18224AFF', '#1B1F4BFF', '#241B47FF'],
        shift: { r: 0, g: -0.1, b: -0.2, a: 0 },
      },
      {
        name: 'glow', area: [0, 1, 0.1, 0.62], spacing: 1 / 50, focus: [0.62, 0.52], angle: 'flow',
        offset: [0, 0], radiusIndex: 3, squiggle: 2.9, weight: 0.9, aa: -1,
        palette: ['#FF7A3D1C', '#F9A03F1C', '#E4572E1C', '#C2528A1C', '#FF9E6B1C'],
        shift: { r: 0, g: -0.2, b: 0, a: -0.3 },
      },
      {
        name: 'sun', kind: 'rings',         size: 0.13, rings: 4, focus: [0, 0], angle: 'flow',
                offset: [0.62, 0.52], radiusIndex: 1, squiggle: 1.5, weight: 1, aa: 1.1,
        palette: ['#FFB347FF', '#FF8C42FF', '#FFD27FFF', '#FF6B35FF', '#FFE2A8FF'],
        shift: { r: 0, g: -0.1, b: 0, a: -0.3 },
      },
      {
        name: 'mountains', kind: 'ridge', base: 0.64, amplitude: 0.3, frequency: 2.2, phase: 3,
                depth: 0.2, spacing: 1 / 60, focus: [0.62, 0.52], angle: { fixed: 1.57, jitter: 0.2 },
        offset: [0, 0], radiusIndex: 1, squiggle: 2, weight: 1, aa: -1,
        palette: ['#6A5A8EFF', '#5C5084FF', '#4F4676FF', '#74608FFF', '#584D80FF'],
        shift: { r: -0.25, g: -0.15, b: -0.1, a: 0 },
      },
      {
        name: 'hills', kind: 'ridge', base: 0.78, amplitude: 0.16, frequency: 1.6, phase: 11,
                depth: 0.2, spacing: 1 / 60, focus: [0.62, 0.52], angle: { fixed: 1.57, jitter: 0.2 },
        offset: [0, 0], radiusIndex: 1, squiggle: 2, weight: 1, aa: -1,
        palette: ['#2E3566FF', '#363E70FF', '#282E5CFF', '#3A3C6EFF', '#313763FF'],
        shift: { r: -0.15, g: -0.1, b: -0.05, a: 0 },
      },
      {
        name: 'snow', kind: 'ridge', base: 0.9, amplitude: 0.1, frequency: 1.2, phase: 21,
        depth: 0.4, spacing: 1 / 55, focus: [0.62, 0.52], angle: { fixed: 1.57, jitter: 0.25 },
        offset: [0, 0], radiusIndex: 2, squiggle: 2.5, weight: 1.1, aa: -1,
        palette: ['#F2F6FFFF', '#DCE6F5FF', '#C5D5EBFF', '#B3C7E6FF', '#EAF1FBFF', '#9FB4D8FF'],
        shift: { r: -0.25, g: -0.15, b: -0.03, a: 0 },
      },
      {
        name: 'pines', kind: 'trees', area: [0.03, 0.32, 0.72, 0.9], count: 7, height: 0.17, spacing: 0.016,
        focus: [0.15, 0.8], angle: { fixed: 1.57, jitter: 0.1 },
        offset: [0, 0], radiusIndex: 0, squiggle: 1.2, weight: 1, aa: -1,
        palette: ['#0B2A24FF', '#123B30FF', '#1A4A3AFF', '#0F332BFF', '#E8F0FFFF'],
        shift: { r: 0, g: 0, b: 0, a: 0 },
      },
      {
        name: 'flakes', kind: 'scatter', area: [0, 1, 0, 0.95], count: 220, focus: [0.5, 0.5],
        angle: { fixed: 0, jitter: 6.28 },
        offset: [0, 0], radiusIndex: 0, scale: 0.3, squiggle: 0.5, weight: 0.7, aa: 1,
        palette: ['#FFFFFFD0', '#EAF1FBC0', '#FFFFFFA0'],
        shift: { r: 0, g: 0, b: 0, a: 0 },
      },
    ],
  },
};
