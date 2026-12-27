# Vayo

A hotel-booking learning project. So far it lists and searches hotels and shows one hotel.

## Layout

| Path                 | What it is                                                         |
| -------------------- | ------------------------------------------------------------------ |
| `apps/api`           | Express 5 API, errors as `application/problem+json`                |
| `apps/web`           | Vue 3 app: Vue Router, Pinia Colada, Reka UI, Tailwind 4           |
| `packages/contracts` | Zod schemas shared by the API and the web app, and the OpenAPI doc |
| `packages/db`        | Drizzle schema, migrations and seed (PostgreSQL 19)                |
| `packages/domain`    | Pagination helpers                                                 |

A pnpm monorepo with Vite+ (`vp`) as the toolchain. Versions live in the catalog in
`pnpm-workspace.yaml`.

## Run it

You need Node 26 (see `.node-version`), pnpm 12.31.0 and, for the database, Docker.

```sh
pnpm install
cp apps/api/.env.example apps/api/.env
pnpm exec vp run services:up
pnpm exec vp run db:migrate
pnpm exec vp run db:seed
pnpm run dev
```

The web app is on <http://localhost:5173> and proxies `/api` to the API on port 3000.

To work on the web app without the API or a database, use mocked responses:

```sh
pnpm --filter @vayo/web dev:mock
```

## Tracing

The API can send OpenTelemetry traces (HTTP, Express and PostgreSQL spans) to Jaeger. It is off unless
`OTEL_ENABLED=true`, so the tests and `ready` need no collector.

`pnpm exec vp run services:up` also starts Jaeger. Set `OTEL_ENABLED=true` in `apps/api/.env`, then:

```sh
pnpm run dev
```

Use the app on <http://localhost:5173>, then open Jaeger on <http://localhost:16686> and search for the
service `vayo-api`. Spans are sent in batches, so allow a few seconds.

- `OTEL_EXPORTER_OTLP_ENDPOINT` is the collector's OTLP/HTTP address (default
  `http://localhost:4318`), and `OTEL_SERVICE_NAME` renames the service.
- Export errors are silent by default. `OTEL_LOG_LEVEL=error` prints them.
- Without a collector the API still serves requests, but stopping it can take several seconds while
  the last export gives up.
- The API's `dev` and `start` scripts load tracing with `--import ./src/instrumentation.ts`, so
  running `src/main.ts` directly, as the E2E stack does, is never traced.

## Check it

The browser tests need Chromium once:

```sh
pnpm --filter @vayo/web exec playwright install chromium
```

Then run the whole gate (format, lint, types, tests, build). The tests need no database.

```sh
pnpm exec vp run ready
```

## End-to-end tests

Playwright drives the built app against the real API and PostgreSQL, with axe accessibility checks.
With the database running (`pnpm exec vp run services:up`) and Chromium installed:

```sh
pnpm exec vp run e2e
```

It drops and refills its own database, `vayo_e2e`, with the 30 mock hotels, and listens on ports 3100
and 4173, so `pnpm dev` can stay up. `E2E_DATABASE_URL` points it elsewhere; the database name must
end in `_e2e` or `_test`.

## Quality gates

`pnpm exec vp run ready` also runs `knip` (unused code and dependencies) and `size-limit` (budgets
of 250 kB JavaScript and 50 kB CSS, compressed, on the web build).

Lighthouse runs against the production build and the real API, so it needs the database and Chromium:

```sh
pnpm exec vp run lighthouse
```

It audits the home page and one hotel page, three runs each, and fails below 0.9 performance, 1.0
accessibility, 0.9 best practices and 0.9 SEO. Reports land in `apps/web/.lighthouseci/reports`.

## Storybook

Storybook documents the components and pages in isolation, with the a11y addon and the same MSW
handlers the app uses, so stories run without the API or a database:

```sh
pnpm --filter @vayo/web storybook
```

It serves on <http://localhost:6006>. `pnpm --filter @vayo/web build-storybook` writes the static
build to `apps/web/storybook-static`.

## Visual regression

`pnpm exec vp run visual` builds Storybook, compares a screenshot of every story at a desktop viewport
(and of the page stories at a phone viewport too), and runs axe on each. It is not part of `ready`.

Baselines are platform-specific, because system fonts render differently on each OS, and live under
`apps/web/visual/baselines/{platform}`. Only the `win32` baselines are committed. CI does not compare
screenshots: its `visual` job regenerates the Linux baselines and uploads them as the
`visual-baselines-linux` artifact. On a platform without committed baselines, generate your own with:

```sh
pnpm exec vp run visual:update
```

## API

- `GET /api/v1/hotels?query=&page=&pageSize=`: hotels in name order; `query` matches name or town
- `GET /api/v1/hotels/{hotelId}`: one hotel
- `GET /health` and `GET /openapi.json`

## How the web app behaves

- The search text and page live in the URL, so a search can be shared, and back and forward work.
- A hotel that fails to load shows an error and a link back. It does not retry by itself.
