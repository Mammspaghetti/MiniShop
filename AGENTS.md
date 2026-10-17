# Repository Guidelines

## Project Structure & Module Organization

MiniShop contains two independent applications; run commands inside the appropriate directory.

- `back/`: Java 17, Spring Boot, and Maven. Code lives under `src/main/java/com/example/demo/`, split into `controllers/`, `services/`, `entity/`, and `repository/`. Configuration is in `src/main/resources/application.properties`; tests are in `src/test/java/`.
- `front-react/`: React and TypeScript with Vite. Pages and colocated CSS belong in `src/pages/`, API calls in `src/services/`, shared types in `src/types/`, and assets in `src/assets/` or `public/`.

## Build, Test, and Development Commands

From `back/`, use PowerShell:

- `.\mvnw.cmd spring-boot:run`: start the API on port 8080.
- `.\mvnw.cmd test`: run backend tests.
- `.\mvnw.cmd package`: test and build the application JAR.

On Unix, replace `.\mvnw.cmd` with `./mvnw`. Avoid Maven offline mode when dependencies are uncached.

From `front-react/`:

- `npm install`: install dependencies.
- `npm run dev`: start Vite on port 5173.
- `npm run build`: type-check TypeScript and build production assets.
- `npm run lint`: run ESLint, including React Hooks checks.
- `npm run preview`: serve the production build locally.

## Coding Style & Naming Conventions

Match surrounding formatting: frontend code generally uses two-space indentation; Java controllers use four spaces, while some Java files use tabs. Use PascalCase for components and Java classes, camelCase for functions and variables, and `import type` for TypeScript types. Keep page CSS beside its component. Preserve French user-facing strings. Use shared CSS custom properties from `src/index.css`. ESLint is configured; no dedicated formatter is configured.

## Testing Guidelines

Backend tests use JUnit Jupiter and Spring Boot testing. Mirror package paths and name test classes `*Tests`, following `MiniShopApplicationTests`. No coverage threshold or frontend test runner is configured. For frontend changes, run build and lint, then verify affected flows with both servers running. Add focused backend regression tests for changed behavior.

## Commit & Pull Request Guidelines

History contains only `Initial commit`; no commit convention is established. Use concise, imperative subjects. Keep changes focused. PRs should describe behavior changes, list validation performed, link relevant issues, and include screenshots for UI changes.

## Architecture & Configuration

Current product endpoints call EscuelaJS; seeded H2 data is separate from those responses and resets on restart. The frontend API URL and product-controller CORS origin are hardcoded for local development. Keep them aligned when changing ports. Do not commit production credentials.
