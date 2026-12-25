---
version: 1
slug: "index-html"
primary_target: "index.html"
related_targets: []
---

# Surface brief: index.html (portfolio level + classic view)

- Scope: the whole site, one page with two views (game, classic).
- Mode: Experience (the visitor is inside the work); classic view is its Read-mode companion.
- Audience and job: see PRODUCT.md. Recruiters must reach the facts in seconds; players get a real level.
- Proof: five real repos, their READMEs, and the pixel-art game itself.
- Constraints: original art, no Nintendo assets; GitHub-only contact; no build step; reduced motion opens classic.
- Open decisions: email or LinkedIn if the user supplies them later.

## Direction contract

THESIS: The portfolio is a level, not a page about a level. Joaquín's repos are physical blocks you bump in a playable side-scroller set in Paraguay, and the same facts sit one press away in a classic view. It refuses the category default (dark hero plus a grid of project cards) and the costume version of this brief (a static page in a pixel font).

OWN-WORLD: Siesta-hour Paraguay in an NES-limited palette. Banded afternoon sky (#3CBCFC, #A4E4FC, #FCE0A8), tierra colorada ground (#A81000, #E45C10) under #00A800/#58D854 grass, pink lapacho trees (#F878F8, #F8B8F8), karanda'y palms, distant blue cerros, teal pipes (#008888, #00E8D8), navy code blocks with a white `</>` glyph, gold guaraní (₲) coins, beetle bugs you stomp to fix. Press Start 2P for display and HUD, Pixelify Sans for reading text. 16 px tiles, integer scaling, black pixel outlines, stepped pixel borders on DOM panels, no gradients or glass.

STORY: The visitor lands inside the level and sees at once that it is playable and what it holds: the name plate in the sky, a HUD reading 0/5 projects, and the first block glowing ahead. They run right and bump five blocks. Each pops the project's own pixel icon and opens a card with the pitch, highlights, stack and repo link. Then they climb a pyramid whose steps are labelled with his skills, take the GitHub pipe, and reach the finish pole, where a contact card closes the run. A recruiter presses Classic view at any moment and reads the same content as a plain page.

FIRST VIEWPORT: The canvas fills the viewport. A world-anchored name plate sits in the upper left: h1 "JOAQUÍN FERNÁNDEZ", "CS student · Paraguay", a one-line intro, and two actions ("Press → to play" and a Classic view button). The hero stands at lower left on red earth, and the first `</>` block with its floating label sits at about 70% of the width. The HUD bar runs along the top: projects 0/5, coins, bugs fixed, sound, Classic view. Touch screens get a handheld control deck in portrait and corner buttons in landscape.

FORM: seed: none (pinned). "I need you to see my github, order it in a professional manner and make me a mario bros style portfolio" + chosen option "Playable side-scroller: Arrow keys/touch to run & jump through a level; hitting ? blocks pops out project cards; pipes link to repos. Includes a 'skip game' plain view for recruiters." Translation named in the approved plan: `</>` blocks replace the "?" block.

FINISH: "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
