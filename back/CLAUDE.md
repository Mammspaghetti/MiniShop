# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository layout

Two independent, unrelated-at-build-time frontend apps sit side by side. There is no root-level package manifest, workspace, or tooling — always `cd` into an app directory before running anything.

- `front-react/` — Vite + React 19 + TypeScript. **This is where the actual MiniShop UI lives**; treat it as the primary app.
- `front2/` — Angular 17 CLI scaffold with SSR enabled. Still the untouched generated starter (`app.routes.ts` is empty, `app.component.html` is the default Angular welcome page). Nothing shop-related has been built here yet.

Only `front2/` is a git repository (single "initial commit"); the root directory and `front-react/` are not under version control.

## Commands

### front-react

```bash
cd front-react
npm run dev        # Vite dev server
npm run build      # tsc -b && vite build
npm run lint       # eslint .
npm run preview    # serve the production build
```

There is no test runner configured in `front-react`.

### front2

```bash
cd front2
npm start                  # ng serve -> http://localhost:4200
npm run build              # ng build (production by default, prerender + SSR)
npm test                   # ng test (Karma + Jasmine, Chrome launcher)
npm run serve:ssr:front2   # node dist/front2/server/server.mjs after a build
```

Run a single Angular spec by narrowing the Karma include:

```bash
cd front2
npx ng test --include='**/app.component.spec.ts'
```

## Backend dependency

No backend exists in this repo. `front-react/src/services/productService.ts` hardcodes `API_URL = "http://localhost:8080"` and calls `GET /products`. The expected response shape is in `src/types/product.ts` (`Product` with `images: string[]` and a nested `Category`) — it matches the Platzi Fake Store API payload. Nothing will render on `Home` without a server answering on port 8080, and there is no proxy config or env var to override the host; change the constant directly if the API moves.

## front-react conventions

- Routing is declared in `App.tsx` with `react-router-dom` v7 (`BrowserRouter` / `Routes`). Only `/` is wired up today; `Home.tsx` already links to `/products` and `/products/:id`, which are dead links until those routes exist.
- Pages live in `src/pages/` as `Page.tsx` + colocated `Page.css`, imported directly by the component. API calls go in `src/services/`, shared types in `src/types/` (imported with `import type`, required by `verbatimModuleSyntax`).
- Data fetching pattern in `Home.tsx`: `useEffect` + local `products` / `loading` / `error` state, with early returns for loading and error. There is no data-fetching library or global store.
- **The React Compiler is enabled** (`babel-plugin-react-compiler` via `@rolldown/plugin-babel` in `vite.config.ts`). Don't hand-add `useMemo`/`useCallback`/`memo` for performance; the compiler handles memoization. Write straightforward components and let it do its work.
- `tsconfig.app.json` runs strict-ish settings including `noUnusedLocals`, `noUnusedParameters`, and `erasableSyntaxOnly` (no enums, no parameter properties — use `type`/`const` objects instead). `npm run build` type-checks; `npm run dev` does not.
- `src/index.css` defines the design tokens (`--text`, `--bg`, `--accent`, `--border`, `--sans`, …) with a `prefers-color-scheme: dark` override. New styles should consume those custom properties rather than hardcoding colors; note `Home.css` currently hardcodes `#ddd`/`white` and is out of step with this.
- User-facing strings are in French.

## front2 conventions

Standalone-component Angular (no NgModules) bootstrapped via `bootstrapApplication` in `main.ts` with providers in `app.config.ts`. SSR/hydration is on: `provideClientHydration()` on the client, `provideServerRendering()` merged in `app.config.server.ts`, and `server.ts` is the Express entry used by the built server bundle. Component styles use SCSS (set as the schematic default in `angular.json`), selector prefix `app`.
