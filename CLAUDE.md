# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository layout

MiniShop is a two-part app with no root-level build tooling or workspace — always `cd` into `back/` or `front-react/` before running anything.

- `back/` — Spring Boot 4.1 REST API on Java 17, Maven. Serves port 8080.
- `front-react/` — Vite + React 19 + TypeScript SPA. Dev server on port 5173.

Both live in a single git repo rooted at the repo root. `back/CLAUDE.md` is stale (it describes a `front2/` Angular app that no longer exists and states no backend exists) — don't trust it.

## Commands

### Backend (`back/`)

```bash
./mvnw spring-boot:run                      # start API on :8080
./mvnw test                                 # run tests
./mvnw test -Dtest=MiniShopApplicationTests # run a single test class
./mvnw package                              # build the jar
```

On Windows use `.\mvnw.cmd` from PowerShell. Don't pass `-o`/offline — the surefire and spring-boot plugin artifacts are not fully cached locally and the build fails offline.

Once running: Swagger UI at `/swagger-ui/index.html`, OpenAPI JSON at `/v3/api-docs`, H2 console at `/h2-console` (JDBC `jdbc:h2:mem:minishop`, user `sa`, password `pass`).

### Frontend (`front-react/`)

```bash
npm run dev      # Vite dev server on :5173
npm run build    # tsc -b && vite build (this is what type-checks; dev does not)
npm run lint     # eslint .
npm run preview  # serve the production build
```

No test runner is configured in `front-react`.

Both servers must be running to see anything: the React app fetches from `http://localhost:8080`, and the backend's CORS allows exactly `http://localhost:5173`.

## Architecture

### The backend is a proxy, not a datastore

Every controller endpoint is a thin pass-through to the external **EscuelaJS / Platzi Fake Store API** (`https://api.escuelajs.co/api/v1`), built with `RestClient` from the `RestClient.Builder` bean in `MiniShopApplication`. Most endpoints return the upstream JSON verbatim as a `String`, so the API's response shape is EscuelaJS's shape, not the local entities'.

Running in parallel — and wired to nothing — is a complete JPA/H2 layer: `entity/` (`Product`, `Category`, `User`, `Panier`), `repository/` (`ProductRepository`, `CategoryRepository`), and two `CommandLineRunner` seeders in `MiniShopApplication` that insert French sample rows (Clavier, Souris, Écran…) into an in-memory H2 database at startup. **No controller ever reads from these repositories.** The seeded data is invisible through the REST API; only `/h2-console` shows it. Schema is `create-drop`, so it resets on every restart.

When adding features, decide deliberately which of the two worlds you are in — the current endpoints proxy upstream, the persistence layer is unused scaffolding.

### Known breakage to work around

- `GET /products/{id}` is the one endpoint that deserializes into the local `Product` entity instead of passing text through, and the mapping doesn't line up. EscuelaJS sends `title`/`images`; the entity has `name`/`price`/`stock` with getters named `getProductName`/`getProductPrice`. The endpoint returns `{"productName":null,"productPrice":44.0}` — not the `Product` shape `front-react` expects. Fix the mapping (a DTO/record like `CategoryController.Category` is the pattern already used) before building the product-detail page.
- `@CrossOrigin(origins = "http://localhost:5173")` is on `ProductController` only. `CategoryController` has none, so browser calls to `/categories` from the SPA will fail CORS.
- `Category` and `Product` entities have no no-arg constructor — Hibernate logs `HHH000182` at startup. Seeding works; loading them back through a repository would need one added.
- `UserController` and `services/ProductServices` are empty class stubs, and `Panier` is an id-only entity. `Category` has no getters.

### Frontend

`main.tsx` → `App.tsx` declares routes with `react-router-dom` v7 (`BrowserRouter`/`Routes`). Only `/` is wired up; `Home.tsx` already links to `/products` and `/products/:id`, which are dead links until those routes exist.

Data flow is deliberately minimal — no data-fetching library, no global store. `services/productService.ts` holds `API_URL = "http://localhost:8080"` as a hardcoded constant (no env var or Vite proxy; edit it directly if the API moves) and `Home.tsx` uses the house pattern: `useEffect` + local `products`/`loading`/`error` state with early returns. `types/product.ts` mirrors the EscuelaJS payload (`title`, `images: string[]`, nested `Category`), imported with `import type` as `verbatimModuleSyntax` requires.

Pages live in `src/pages/` as `Page.tsx` plus a colocated `Page.css` imported by the component.

## Frontend conventions

- **The React Compiler is enabled** (`babel-plugin-react-compiler` via `@rolldown/plugin-babel` in `vite.config.ts`). Don't hand-add `useMemo`/`useCallback`/`memo` for performance; write straightforward components and let the compiler memoize.
- `tsconfig.app.json` sets `noUnusedLocals`, `noUnusedParameters`, and `erasableSyntaxOnly` — no enums and no constructor parameter properties; use `type` aliases and `const` objects.
- `src/index.css` defines the design tokens (`--text`, `--bg`, `--accent`, `--border`, `--sans`, …) with a `prefers-color-scheme: dark` override. Consume those custom properties rather than hardcoding colors; note that `Home.css` currently hardcodes `#ddd`/`white` and is out of step with this.
- User-facing strings and API documentation annotations are in French.
