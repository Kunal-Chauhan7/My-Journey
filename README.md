# My Developer Journey

An interactive, pixel-art platformer portfolio built with Phaser 4 and TypeScript. Explore the milestones of Kunal's education and software engineering career, from Bhiwani through his current role.

## Features

- Seven explorable milestones with details, highlights, and technology lists.
- A custom hometown scene, buildings, terrain, parallax backgrounds, and collectibles.
- Keyboard and touch controls, checkpoints, pause/restart, and a completion screen.
- Background music, sound effects, and responsive, browser-filling layout.
- Secret-code input with animated effects.

## Run locally

Install dependencies and start the Vite development server:

```bash
npm install
npm run dev
```

Open the local URL printed by Vite to play.

Create and preview a production build:

```bash
npm run build
npm run preview
```

## Controls

| Input | Action |
| --- | --- |
| Left / Right arrows | Move |
| Up arrow | Jump |
| E | Explore a nearby milestone or close its details |
| P | Pause or resume |
| R | Restart |
| Esc | Close a panel or resume |
| Music button | Toggle background music |

Touch devices have on-screen movement and jump buttons. Portrait screens show a prompt to rotate to landscape.

## Secret codes

Enter a code in the **Secret** box and select **Use**:

| Code | Effect |
| --- | --- |
| `kanu` | Floating pink heart |
| `rekha` | Floating red heart |
| `pardeep` | Floating muscle |

## Customize

- Update milestone text, dates, highlights, and technologies in [`src/data/journey.ts`](./src/data/journey.ts).
- Update profile links, scene content, or cheat-code effects in [`src/scenes/GameScene.ts`](./src/scenes/GameScene.ts).
- Static images and music are served from [`public/assets/`](./public/assets/).

## Tech stack

- Phaser 4
- TypeScript
- Vite