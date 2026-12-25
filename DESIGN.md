---
name: Joaquín Fernández · Portfolio
description: A playable side-scroller set in siesta-hour Paraguay, with a plain classic view of the same facts.
colors:
  sky-high: "#3cbcfc"
  sky-low: "#a4e4fc"
  horizon-glow: "#fce0a8"
  cerro-blue: "#6888fc"
  tierra-colorada: "#c4400e"
  tierra-deep: "#8a1e04"
  tierra-edge: "#5a1000"
  grass: "#58d854"
  grass-deep: "#00a800"
  lapacho: "#f070b0"
  lapacho-deep: "#c03080"
  pipe-teal: "#00a8a0"
  code-navy: "#0000a8"
  code-navy-light: "#0058f8"
  code-navy-deep: "#000060"
  guarani-gold: "#f8b800"
  ink: "#0c1a4a"
  ink-soft: "#24407c"
  pixel-black: "#000000"
  paper-white: "#fcfcfc"
typography:
  display:
    fontFamily: "\"Press Start 2P\", ui-monospace, monospace"
    fontSize: "40px"
    fontWeight: 400
    lineHeight: 1.35
    letterSpacing: "0em"
  headline:
    fontFamily: "\"Press Start 2P\", ui-monospace, monospace"
    fontSize: "24px"
    fontWeight: 400
    lineHeight: 1.3
  title:
    fontFamily: "\"Press Start 2P\", ui-monospace, monospace"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.5
  body:
    fontFamily: "\"Pixelify Sans\", ui-rounded, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "\"Pixelify Sans\", ui-rounded, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "0.06em"
  chip:
    fontFamily: "\"Pixelify Sans\", ui-rounded, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 600
    lineHeight: 1
spacing:
  px: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "40px"
components:
  button-primary:
    backgroundColor: "{colors.code-navy}"
    textColor: "{colors.paper-white}"
    typography: "{typography.label}"
    padding: ".55em 1.1em .7em"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.code-navy-light}"
  button-ghost:
    backgroundColor: "{colors.paper-white}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    padding: ".55em 1.1em .7em"
  button-ghost-hover:
    backgroundColor: "{colors.horizon-glow}"
  chip-tech:
    backgroundColor: "{colors.paper-white}"
    textColor: "{colors.ink}"
    typography: "{typography.chip}"
    padding: "6px 10px 7px"
  card-head:
    backgroundColor: "{colors.code-navy}"
    textColor: "{colors.paper-white}"
    typography: "{typography.headline}"
    padding: "20px 24px"
  hud-stat:
    textColor: "{colors.paper-white}"
    typography: "{typography.title}"
---

# Design System: Joaquín Fernández · Portfolio

## Overview

**Creative North Star: "The Siesta-Hour Level"**

The portfolio is a level, not a page about one. Everything sits in one world: an NES-era platformer painted with Paraguay's own materials, with tierra colorada underfoot, pink lapacho trees, karanda'y palms, blue cerros on the horizon and a thatched rancho at the finish. Repositories are `</>` blocks, skills are labelled steps, links are teal pipes, and coins are guaraníes. The classic view is the same world seen from above the ground: the sky as the page, and the ground and rancho as its close.

Pixels are the material. Every sprite, tile and icon is drawn at 1 game pixel and scaled by whole numbers. Type is a bitmap face at its native 8 px grid, and DOM chrome copies the same stepped edges. Nothing is smooth, blurred or rounded.

The world borrows a familiar genre's mechanics, never its assets: no Nintendo characters, sprites, music, level layouts or names.

**Key Characteristics:**
- Banded, dithered daytime sky over red earth, with all colours drawn from a limited NES-style palette.
- Integer-scaled pixel art with black outlines; text in Press Start 2P at multiples of 8 px.
- Notched 4 px black frames on every panel and button, and no border radius anywhere.
- Content lives in the classic view's markup; the game reads it, so both views say the same thing.

## Colors

A saturated daylight palette: two sky blues and a horizon glow over tierra-colorada red, with code-block navy as the interactive colour and gold for rewards.

### Primary
- **Code Navy** (#0000a8): every button, the `</>` blocks and the card header band. Light (#0058f8) marks hover and the block bevel; deep (#000060) marks the pressed edge.

### Secondary
- **Tierra Colorada** (#c4400e): the ground tiles and the classic view's footer band. Deep (#8a1e04) is used for section headings and the touch control deck; edge (#5a1000) outlines cliff sides.
- **Lapacho** (#f070b0): tree canopies, petals and the pennant. Deep (#c03080) is the highlight-list bullet.

### Tertiary
- **Guaraní Gold** (#f8b800): coins, the role line under the name, and hint separators. Reserve it for reward and identity.
- **Pipe Teal** (#00a8a0): pipes only, the level's links out.

### Neutral
- **Sky High** (#3cbcfc) and **Sky Low** (#a4e4fc): the game sky bands, the classic header and the page ground. Horizon Glow (#fce0a8) is the band behind the cerros.
- **Ink** (#0c1a4a) for body text and **Ink Soft** (#24407c) for highlight lists, both on sky or white.
- **Pixel Black** (#000000) for outlines and frames, and **Paper White** (#fcfcfc) for panels, chips and outlined display text.

### Named Rules
**The Outlined Light Rule.** White or gold text over the sky always carries a one-font-pixel black outline (`--outline`, 0.125em in 8 directions); without it, light text on sky fails contrast.

**The Daylight Rule.** The world is a daytime scene for visitors at desks; there is no dark theme.

## Typography

**Display Font:** Press Start 2P (ui-monospace fallback), self-hosted. It is a bitmap face on an 8-unit grid, so it is only set at 16, 24, 40 or 48 px, where each font pixel maps to whole screen pixels.
**Body Font:** Pixelify Sans (system-ui fallback), self-hosted variable 400 to 700, for anything read in sentences.

### Hierarchy
- **Display** (400, 40px, 1.35; 24px on narrow or short screens, 48px in the classic header from 1100px): the name, mixed case so the accents in Joaquín Fernández survive.
- **Headline** (400, 24px, 1.3): section headings and card titles from 640px, and project titles from 720px.
- **Title** (400, 16px, 1.5): the role line, HUD counters, the "Press → to play" prompt, and project titles on small screens.
- **Body** (400, 1.25rem, 1.5; measure 34ch on the plate, 62 to 66ch in the classic view): the intro, pitches and highlights.
- **Label** (600, 1.0625rem, 0.06em, uppercase): buttons. **Chip** (600, 0.9375rem): stack tags and keycaps.

### Named Rules
**The Native Grid Rule.** Press Start 2P never appears at sizes off its 8 px grid, and accented capitals are avoided because the 8×8 cell squeezes them.

## Layout

The game view is a fixed, full-viewport canvas. The internal resolution is about 232 px tall, scaled by the largest whole number that keeps at least 192 px of width. The ground is aligned to the bottom, with extra sky above. DOM chrome is layered on top: the HUD across the top, the name plate anchored to the world at the upper left, the hint centred at the bottom, and touch controls in the corners (landscape) or on a deck under the screen (portrait).

The classic view is one column (max 68rem) with a fluid gutter (`clamp(16px, 5vw, 48px)`). Projects are a list, not a grid: a 64px icon column beside the text, stacking below 560px. Spacing steps by the 4px pixel unit (4, 8, 16, 24, 40), with section padding `clamp(56px, 8vw, 96px)`. The page ends on the ground: a pixel diorama strip and an earth-coloured credits band.

## Elevation & Depth

No soft shadows. Depth comes from the pixel world itself: parallax layers (cerros at 0.18×, hills and trees at 0.42×, clouds at 0.25× plus drift), dithered sky bands, and bevels drawn inside buttons.

**Shadow Vocabulary**
- `--frame`: `0 -4px 0 0 #000, 0 4px 0 0 #000, -4px 0 0 0 #000, 4px 0 0 0 #000`. The notched pixel border on buttons, cards, the hint bar and touch buttons.
- `--frame-thin`: the same at 2px, for chips and keycaps.
- Button bevel: `inset 0 4px 0 #0058f8` (lit top) and `inset 0 -4px 0 #000060` (shadowed bottom), swapped on press.
- Display extrude: `0 .25em 0 #000` under the outlined name.

## Shapes

Everything is square: `border-radius: 0` throughout, with corners notched by the four-shadow frame instead of rounded. Icons are authored pixel paths in SVG (8×7 grid, `shape-rendering: crispEdges`); sprites and icons render with `image-rendering: pixelated`.

## Components

### Buttons
Chunky pixel keys. Primary: Code Navy, white uppercase label, lit top bevel and dark bottom bevel, `--frame` border, 44px minimum height. Hover lightens to #0058f8. Active presses down 2px and flips the bevel. Ghost variant: Paper White with Ink text and a grey bottom bevel, turning Horizon Glow on hover. Icon buttons are square at the target size. Focus is a 4px black outline offset 4px.

### Chips
Stack tags: Paper White, Ink chip type, `--frame-thin`. Never interactive.

### Project card (dialog)
A native modal `<dialog>`: Code Navy header band with the 64px project icon and the title, a white body reusing the classic view's pitch, highlights and chips, and actions in a row. It enters with a four-step scale-and-fade (`steps(4)`, 0.2s), which is instant under reduced motion.

### HUD
White Title-type counters with the outline, each led by a 2× sprite icon (block, coin, bug); sound toggle and classic-view button at the right. Below 600px the classic-view button collapses to its list icon.

### Signature: the level
Code blocks (navy with a blinking white `</>`) pop the project's own icon and open its card. Skill steps are sandstone plaques with deep-red labels. Teal pipes warp to GitHub or the classic view. The pole and rancho end the run.

## Do's and Don'ts

### Do:
- **Do** take every colour from the frontmatter palette; extend it only with values that sit in the same NES-like range.
- **Do** draw new art in code from palette rows at 1 game pixel, with black outlines on interactive or foreground objects.
- **Do** frame new panels and buttons with `--frame` (or `--frame-thin` for small labels) and keep corners square.
- **Do** add projects and skills in the classic view's markup (`.project` articles, `[data-step]` items); the level builds itself from them.
- **Do** keep the classic view one click away from every game state, and keep it the default under reduced motion.

### Don't:
- **Don't** use rounded corners, gradients, blur, glass or soft drop shadows.
- **Don't** set Press Start 2P off its 8 px grid or in uppercase where accents matter.
- **Don't** use emoji or Unicode glyphs as icons; draw them as pixel SVG paths.
- **Don't** use Nintendo characters, sprites, sounds, level layouts or names.
- **Don't** put light text on the sky without the black outline.
