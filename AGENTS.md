# AGENTS.md

Vayo is a hotel-booking learning project: an Express API and a Vue 3 web app over three shared
packages, in one pnpm monorepo. `README.md` covers running it; this file covers changing it.

## Layout

| Path                 | What it is                                                                      |
| -------------------- | ------------------------------------------------------------------------------- |
| `apps/api`           | Express 5 API. `src/app.ts` builds the app, `src/main.ts` connects and listens  |
| `apps/web`           | Vue 3 app: `src/pages`, `src/features`, `src/api`; MSW mocks in `src/mocks`     |
| `packages/contracts` | Zod schemas for requests and responses, and the OpenAPI document                |
| `packages/db`        | Drizzle schema, SQL migrations and seed; `@vayo/db/testing` recreates databases |
| `packages/domain`    | Pagination helpers                                                              |

## Toolchain

- Node 26 (`.node-version`), pnpm 12.31.0, TypeScript 6.0. Vite+ (`vp`) does format, lint, test,
  build and tasks: the root `vite.config.ts` holds lint and tasks, `apps/web/vite.config.ts` the web
  build and test projects.
- Versions live only in the catalog in `pnpm-workspace.yaml`; packages depend on `catalog:` or
  `workspace:*`. A dependency with an install script must also be listed under `allowBuilds`.
- Node runs the API and the database scripts straight from `.ts`: keep the `.ts` extension in
  relative imports, and use only erasable syntax (no enums or parameter properties). Each app maps
  `#/` to its own `src`.

## Commands

```sh
pnpm install
cp apps/api/.env.example apps/api/.env
pnpm exec vp run services:up      # PostgreSQL 19 and Jaeger, in Docker
pnpm exec vp run db:migrate
pnpm exec vp run db:seed
pnpm run dev                      # API on :3000, web on :5173
pnpm run ready                    # the gate
pnpm exec vp run db:generate      # after editing packages/db/src/schema.ts
pnpm --filter @vayo/web dev:mock  # web app on mocks, no API or database
```

## Tests

| Layer   | Files                                                       | What runs them                                    |
| ------- | ----------------------------------------------------------- | ------------------------------------------------- |
| unit    | `apps/web/tests/unit`, `apps/api/tests`, `packages/*/tests` | Vitest in Node; API tests use PGlite, no database |
| browser | `apps/web/tests/browser`                                    | Vitest browser mode in Chromium, with MSW and axe |
| E2E     | `apps/web/e2e`                                              | `vp run e2e`: built app, real API and PostgreSQL  |
| visual  | `apps/web/visual`                                           | `vp run visual`: screenshot and axe per story     |

- Unit and browser tests are part of `ready`. Browser, E2E and visual tests need Chromium once:
  `pnpm --filter @vayo/web exec playwright install chromium`.
- `apps/web/src/mocks/handlers.ts` serves `dev:mock`, the browser tests and Storybook, so change it
  together with the API contract.

## Gates

`vp run ready` runs `vp check` (format, types, and lint where warnings fail), `typecheck`, `knip`,
`test`, `build` and `size` (250 kB JavaScript and 50 kB CSS, compressed). It must pass before work is
delivered. `vp run lighthouse` is separate. CI runs only `ready`, so run E2E, visual and Lighthouse
locally when behaviour or looks change.

## Conventions

- One commit per logical step, `type(scope): subject`, so the history can be replayed.
- Changes handed back for review are delivered as `git format-patch` files in `patches/` plus a
  `PLAN.md` with one step per patch; apply them with `git am` without opening them. Commit directly
  on the branch only when asked to.
- Few comments: only what the code cannot say.
- Requests and responses are defined in `packages/contracts` and validated at the boundary; errors
  are `application/problem+json`. Import test APIs from `vite-plus/test`.

Behaviour that is deliberate:

- A query containing NUL bytes is a 400; PostgreSQL would otherwise turn it into a 500. The web
  app strips NUL before sending (`apps/web/src/features/search/search-query.ts`), so the 400 is
  only reachable by direct API clients and tests.
- The search text and page live in the URL, and the URL drives the query only on the search page.
- A hotel that fails to load shows an error and a link back, without retrying.

## Tracing

Off unless `OTEL_ENABLED=true` (see the README). It breaks quietly, so keep these true:

- `src/instrumentation.ts` loads with `--import`, ahead of anything importing `express` or `pg`.
- Express is CommonJS imported from ESM, so its spans need the `import-in-the-middle` hook in
  `apps/api/src/tracing.ts` — add newly instrumented packages to the hook's `include` list — and
  that package must exist once in the tree (the override in `pnpm-workspace.yaml`); two copies make
  the Express spans vanish without an error.

## Gotchas

- The seed has 3 hotels and the web page size is 12, so the pager never shows with dev data. E2E
  fills its own `vayo_e2e` database with 30.
- knip can crash with `Array buffer allocation failed`. Set `KNIP_DISABLE_RAW_TRANSFER=1` in the
  shell, then run the gate with `pnpm run ready` — it invokes `knip` directly, so the variable is
  inherited (a `vp run` task would not pass it on). In PowerShell:
  `$env:KNIP_DISABLE_RAW_TRANSFER='1'; pnpm run ready`
- The size budgets are for compressed files; the raw JavaScript is far larger.
- Visual baselines are per platform, `apps/web/visual/baselines/<platform>/<project>/<story>.png`,
  and only `linux` is committed. The threshold is 0, so refresh them with `vp run visual:update`
  only for an intended change.
- The pre-commit hook checks staged files only. Staging `apps/web/.storybook/preview.ts` on its own
  can fail with TS2882; `VP_GIT_HOOKS=0` skips the hook.
- With Docker in WSL, a VM restart makes the API answer 500 for a moment. Retry before debugging.
