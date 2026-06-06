# 🧠 MindSpark — Memory Training Games

A no-install, dependency-free collection of browser minigames designed to
exercise different kinds of memory. Hit each game's objective to trigger a
celebration with fireworks and an announcement — clear **every** objective to
unlock the grand finale.

## How to play

Just open `index.html` in any modern browser. No build step, no server, no
dependencies. Progress is saved automatically in your browser (`localStorage`).

## The games

| Game | Memory targeted | Objective |
|------|-----------------|-----------|
| 🃏 **Memory Match** | Visual · short-term | Clear the Level 3 board (8 pairs) |
| 🎼 **Simon Sequence** | Auditory · working memory | Repeat a sequence of 8 |
| 🔢 **Digit Span** | Numeric · short-term | Recall a 9-digit number |
| 🧭 **Spatial Recall** | Spatial · working memory | Reproduce a 7-tile path |
| ⚡ **N-Back Challenge** | Working memory · focus | Finish a 2-back session at 80%+ accuracy |

Each game escalates in difficulty as you succeed. Intermediate wins fire a quick
burst; reaching the objective fires a full fireworks show. Completing **all five**
objectives sets off a sustained grand-finale fireworks display.

### Levels, pausing & training

Every game is split into levels (e.g. the path length in Spatial Recall, the
number of digits in Digit Span). When you clear a level the game **pauses** so
you can enjoy the fireworks, then offers a choice:

- **↻ Replay this level** — repeat the same difficulty to train it, or
- **Next level →** — advance to a harder level, or
- **↩ Back to games** — return to the hub.

Memory Match also has quick level-jump buttons so you can drill any unlocked
board directly. Because play is paused behind the choice panel, the fireworks
never compete with the next round.

## Project structure

```
index.html        # markup + script includes
styles.css        # all styling
js/
  effects.js      # announcements + WebAudio sound effects (FX)
  fireworks.js    # canvas particle fireworks (Fireworks)
  store.js        # game registry + objective/progress persistence (Store)
  app.js          # hub, routing, celebration wiring
  games/
    match.js      # Memory Match
    simon.js      # Simon Sequence
    digits.js     # Digit Span
    spatial.js    # Spatial Recall
    nback.js      # N-Back Challenge
```

### Adding a new game

Create `js/games/yourgame.js`, call `Store.register({...})` with an `id`, `title`,
`icon`, `type`, `blurb`, `objectiveText`, and a `mount(rootEl, api)` function, then
add a `<script>` tag for it in `index.html`. The `api` gives you:

- `api.milestone(text)` — light celebration (burst + announcement)
- `api.reachObjective(text)` — full celebration; auto-triggers the finale when all objectives are done
- `api.panel({ heading, message, buttons })` — pause the game and show a modal of choices (e.g. replay / next level); `buttons` is a list of `{ label, onClick, primary }`. The panel renders above the fireworks and closes itself before running a button's handler.
- `api.closePanel()` / `api.exit()` — dismiss the panel / return to the hub
- `api.announce(text, opts)` / `api.play(soundName)` — banners & sounds
- `api.best()` / `api.setBest(value)` — per-game best score
- `api.isComplete()` — whether the objective was already met

Return an optional cleanup function from `mount` to tear down timers/listeners.
