# joakofernandez.github.io

My portfolio as a playable retro side-scroller: **https://joakofernandez.github.io**

Run right, bump the `</>` blocks to open each project, climb the skills pyramid and reach the flag. Prefer a plain page? Press **Classic view**, or go straight to https://joakofernandez.github.io/#classic.

## Controls

| Action | Keyboard | Touch |
|---|---|---|
| Move | ← → or A D | left / right buttons |
| Jump | Space, ↑, W or Z | red button |
| Enter a pipe | ↓ or S while standing on it | down button |
| Open the block above you | Enter or E | jump into it |
| Close a card | Esc | Keep playing |

## How it works

Plain HTML, CSS and JavaScript: no build step, no libraries.

- `index.html` holds the content. Projects and skills live in the classic view's markup, and the game reads them from there, so both views always match.
- `art.js` draws the palette, sprites, tiles and parallax backdrop in code.
- `game.js` is the engine: level layout, physics, cards, input and sound.
- `style.css` styles both views.

**Add a project:** copy one of the `<article class="project">` blocks in `index.html`. `data-label` is the text shown over its block in the level, and `data-icon` picks a pixel icon from `art.js` (`calendar`, `card`, `chart`, `device`, `snake`). The level adds a block and a segment for it automatically.

**Add a skill step:** give an item in the Skills list a `data-step` number; the pyramid orders its steps by that number.

**Run locally:** `python3 -m http.server 8000`, then open http://localhost:8000. Adding `?debug` to the URL exposes the game state as `window.__game` for testing.

## Credits

Original pixel art and code. Fonts: Press Start 2P and Pixelify Sans, both under the SIL Open Font License (licences in `fonts/`). `DESIGN.md` and `PRODUCT.md` describe the design system and the product for future changes.
