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

## API key

The key is never stored in the repo or in any file. It lives in one place: the Windows **user
environment variable** `ANTHROPIC_API_KEY` (stored in the registry under `HKCU\Environment`).
The Anthropic SDK reads it automatically, so the code never touches the key. Programs only see
changes after they are restarted, so restart VS Code and open a new terminal after changing it.

| Key | Where it comes from | Where to revoke |
|---|---|---|
| Private (learning) | Personal Console account, console.anthropic.com, key named `agent-lab` | Console > API Keys |
| Competition (team) | Handed out at the hackathon | The organisers |

Set or switch the persistent key (put the real key in place of the placeholder):

```powershell
[Environment]::SetEnvironmentVariable('ANTHROPIC_API_KEY', '<key>', 'User')
```

Switch to the competition key and back without losing the private one: keep the private key in a
password manager, or in a second user variable `ANTHROPIC_API_KEY_PRIVATE`. Then:

```powershell
# one-time: save a copy of the private key under another name
[Environment]::SetEnvironmentVariable('ANTHROPIC_API_KEY_PRIVATE', [Environment]::GetEnvironmentVariable('ANTHROPIC_API_KEY','User'), 'User')

# use the competition key for this terminal only (nothing persisted, gone when the terminal closes)
$env:ANTHROPIC_API_KEY = '<competition key>'

# or make it persistent, and later switch back
[Environment]::SetEnvironmentVariable('ANTHROPIC_API_KEY', '<competition key>', 'User')
[Environment]::SetEnvironmentVariable('ANTHROPIC_API_KEY', [Environment]::GetEnvironmentVariable('ANTHROPIC_API_KEY_PRIVATE','User'), 'User')
```

The per-terminal form is the safest for the event: it cannot leave the competition key behind.
A process environment variable overrides the user one, so a new terminal goes back to the private key.

Check which key is active without printing it:

```powershell
$k = $env:ANTHROPIC_API_KEY; if ($k) { "set, ends with ...$($k.Substring($k.Length - 4))" } else { 'not set' }
```

Test the key from PowerShell (Anthropic's curl examples need rewriting: PowerShell uses a backtick
for line continuation, and JSON quoting differs):

```powershell
$body = @{ model = 'claude-haiku-5-5'; max_tokens = 100
  messages = @(@{ role = 'user'; content = 'Hello, world' }) } | ConvertTo-Json -Depth 5
$r = Invoke-RestMethod -Uri https://api.anthropic.com/v1/messages -Method Post `
  -ContentType 'application/json' -Body $body `
  -Headers @{ 'x-api-key' = $env:ANTHROPIC_API_KEY; 'anthropic-version' = '2026-10-21' }
$r.content[0].text; $r.usage
```

Rules: never paste a key into chat, commit it, or put it in a `.env` that is not ignored
(`.env` and `*.key` are in `.gitignore`). If a key leaks, delete it in the Console and create a new one.
Competition keys may carry a spending limit or expire after the event, so don't rely on them for practice.

## Status

| Item | State |
|---|---|
| Art engine, themes `original`, `christmas`, `winter_dusk` | Done. Base art tagged `v1-winter-dusk` |
| Presents layer, `state.json` | Done, tested with 3 presents |
| `tools/render.ps1` headless screenshot | Done |
| Anthropic Console account and API key | Done. Key in `ANTHROPIC_API_KEY`, verified with a Haiku call |
| Agent code (designer, critic, handover, loop cap, logging) | Not yet |

## Plan

1. Hand-write a single agent loop against the Messages API (tool use, stop reasons).
2. Add a second agent with its own system prompt and a handover. Idea: a designer picks the next
   present and writes it to `state.json`. A critic looks at the rendered PNG and answers OK or a change request.
3. Failure modes: turn cap, bad JSON from the model, cost logging.
4. Rehearse a 5-minute demo.

Target: javaBin Julehackathon, Bergen, 17 Dec 2026 (at least two cooperating agents on the Claude API).

