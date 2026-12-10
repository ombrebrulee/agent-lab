# agent-lab

Personal learning project: building multi-agent systems on the Claude API
(agent loop, tool calls, agent-to-agent handover). Non-sensitive toy data only.

## art/

Generative brushstroke art in p5.js (hand-coded, cleaned up from an earlier project).
Open `art/index.html` in a browser. The picture is described as data in
`art/themes.js`, so an agent can change its look by changing a theme or by passing overrides.

| URL parameter | Meaning |
|---|---|
| `theme` | `original`, `christmas` or `winter_dusk` (see `themes.js`) |
| `hash` | `0x…` seed. The same hash always gives the same picture |
| `size` | canvas size in pixels |
| `params` | JSON overrides: `background` and `layers` (matched by `name`) |

Example:
`art/index.html?theme=christmas&hash=0x1234abcd&params={"layers":[{"name":"star","weight":2}]}`

The page sets `window.artDone = true` when drawing has finished, which a headless
browser can wait for before taking a screenshot.

Render a screenshot from PowerShell (headless Edge, takes about 30 s):

```powershell
.\tools\render.ps1 -Theme winter_dusk -Hash 0x1234abcd -Params '{"background":"#000"}' -Out out.png
```

## Presents

The `params` JSON can hold a `presents` list. Each entry is `{x, y, w, h, color, ribbon}` in canvas fractions (x, y is the top-left corner). Presents are drawn after everything else, in list order, so later ones stack on top. The scene underneath stays the same for a given hash. Example: `art/example_presents.json`.

