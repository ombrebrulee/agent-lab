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

## state.json

The shared state between agent runs. It holds the `theme`, the `hash` and the `presents` list
(empty at the start). A run reads it, appends one present, writes it back and renders.
The whole file can be passed as `-Params`, since keys the sketch doesn't use are ignored:

```powershell
.\tools\render.ps1 -Theme winter_dusk -Hash (gc state.json | ConvertFrom-Json).hash -Params (gc state.json -Raw) -Out out.png
```

## Status

| Item | State |
|---|---|
| Art engine, themes `original`, `christmas`, `winter_dusk` | Done. Base art tagged `v1-winter-dusk` |
| Presents layer, `state.json` | Done, tested with 3 presents |
| `tools/render.ps1` headless screenshot | Done |
| Anthropic Console account and API key | Not yet (key goes in an environment variable, never in the repo) |
| Agent code (designer, critic, handover, loop cap, logging) | Not yet |

## Plan

1. Hand-write a single agent loop against the Messages API (tool use, stop reasons).
2. Add a second agent with its own system prompt and a handover. Idea: a designer picks the next
   present and writes it to `state.json`. A critic looks at the rendered PNG and answers OK or a change request.
3. Failure modes: turn cap, bad JSON from the model, cost logging.
4. Rehearse a 5-minute demo.

Target: javaBin Julehackathon, Bergen, 17 Dec 2026 (at least two cooperating agents on the Claude API).

