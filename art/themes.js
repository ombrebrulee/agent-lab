// Themes describe the picture as data, so it can be changed without touching the drawing code.
//
// Layer fields (sizes are fractions of the canvas size D):
//   kind        "grid" (default) or "rings"
//   area        grid: [x0, x1, y0, y1]
//   spacing     grid: distance between brushstrokes
//   size, rings rings: ellipse size and number of rings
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
};
