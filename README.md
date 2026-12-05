# Code Repo

**Your code repository explained in design language.**

Code Repo maps any public GitHub repository as a visual diagram. It translates technical structure — files, layers, dependencies — into concepts familiar to product designers: what each part is, what it does, and how pieces connect.

![Code Repo screenshot](https://raw.githubusercontent.com/MartaCondeDesign/code-repo/main/public/screenshot.png)

## Features

- **Visual map** — interactive diagram of the repository's architecture organized by layer (Docs, Foundation, UI, Application)
- **File tree** — explore the full file hierarchy with search and folder navigation
- **Inspector panel** — select any node to read plain-language explanations of what it is and what it does
- **Alternate explanations** — request up to 3 alternative ways to understand each part
- **Project Guide** — floating assistant with design-system metrics (components, tokens, documentation, assets); clicking a metric highlights it on the map and in the tree
- **Accessibility** — dyslexia-friendly font, high contrast, warm background, and reading focus mode
- **Spanish / English** — switch languages at any time

## Getting started

### Requirements

- Node.js 18+
- A GitHub personal access token is **not required** — the analyzer clones public repositories via HTTPS

### Run locally

```bash
npm install
npm run dev
```

The app opens at `http://localhost:4311`.

The repository analyzer runs as a separate server:

```bash
node server/index.mjs
```

The Vite dev server proxies `/api` calls to `http://localhost:4314`.

### Build

```bash
npm run build
```

Output goes to `dist/`. The frontend is a static Vite + React 19 app built with Tailwind CSS v4 and shadcn/ui. The `server/` directory contains a lightweight Node.js API that clones and analyzes any public GitHub repository.

## Project structure

```
src/
  App.jsx                 Shell: header, resizable panels, guide, tour, token dialog
  index.css               Tailwind v4 + shadcn theme mapped to the design tokens
  components/ui/          shadcn/ui components (button, dialog, popover, tabs...)
  features/
    header/               Repository search, reading options, language toggle
    tree/                 File tree with search and type filters
    canvas/               React Flow map (lanes, chips, labelled edges, layout)
    inspector/            Right panel: what it is, what it does, preview, code
    guide/                Project Guide (metrics, information, section reading)
    onboarding/           Guided tour
    token/                Personal access token dialog
    footer/               Footer and credits
  state/map-store.jsx     Shared selection and category state (tree, canvas, inspector, guide)
  lib/                    i18n, categories, design summary, constants, demo map, text helpers
  hooks/                  useLocalStorage, useRepoAnalysis
server/
  index.mjs               HTTP API server (POST /api/analyze)
  analyze.mjs             Repository analysis and map generation (monorepo aware)
api/analyze.js            Serverless version of the analyzer (GitHub API)
contracts/                Detection contracts for each design-system part
```

## Documentation

- [`docs/como-funciona.md`](docs/como-funciona.md): how Code Repo reads a repository, classifies it into blocks and decides what to show (Spanish).
- [`docs/adr/`](docs/adr/README.md): architecture decision records.
- Visual rules live as tokens (`src/index.css`, `src/lib/tokens.js`) and shadcn components (`src/components/ui/`), protected by tests (`npm test`).
- [`contracts/`](contracts/): detection contracts for each design-system part.

## License

MIT
