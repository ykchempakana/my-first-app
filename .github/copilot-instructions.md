# Repository instructions

## Project structure

This is a dependency-free, browser-only side-scrolling game built with plain HTML, CSS, and JavaScript; there is no bundler or framework.

- `index.html` defines the Japanese-language page, HUD, canvas, restart button, and touch controls. It loads `style.css` and loads `script.js` with `defer`.
- `style.css` owns the page layout and responsive presentation. Touch controls are shown at viewport widths of 640px and below.
- `script.js` owns the game state, level data, input handling, physics, collision checks, HUD updates, and Canvas rendering. Its `requestAnimationFrame` loop calls `update` and `draw`.

The canvas uses a 960×540 logical coordinate space. Level geometry is defined by the `platforms`, `spikes`, and `coinPositions` arrays in `script.js`; keep it consistent with `WORLD_WIDTH` and the goal position.

## Commands

There is no configured build, test runner, or linter, and no package manifest. To check JavaScript syntax, run:

```sh
node --check script.js
```

There is no single-test command. For a manual browser check, serve the repository root with `python3 -m http.server 8000` and open `http://localhost:8000`.

## Code conventions

- Keep the implementation framework-free and split markup, presentation, and game behavior across the existing HTML, CSS, and JavaScript files.
- The JavaScript depends on the HTML selectors `#game`, `#coin-count`, `#lives`, `#message`, and `#restart`. Update both sides when changing these IDs.
- Touch buttons use `data-control="left"`, `"right"`, or `"jump"`; these values are consumed by the JavaScript input state.
- Keep keyboard and touch input behavior aligned when changing controls. Keyboard movement uses arrows or A/D; jump uses Space, Up, or W.
- Game and level positions are expressed in canvas/world pixels in `script.js`; the canvas element's dimensions and the CSS 16:9 aspect ratio are part of that coordinate setup.
- Display all user-facing explanations, instructions, and game messages in Japanese.
