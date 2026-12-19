# CLAUDE.md

An app on Cloudflare Workers with a database: Astro, Tailwind and D1 (SQLite). It comes with a small notes example.

## Commands

- `npm run dev`: applies migrations to the local database, then starts the dev server on `PORT` (default 4321). No Cloudflare account needed.
- `npm run typecheck`: generates binding types, then checks TypeScript. Run it before committing.
- `npm run build`: the production build, in `.cloudflare/output/`.
- `npm run db:new <name>`: a new migration. `npm run db:migrate`: applies migrations locally.
- `npm run deploy`: deploys (creates the database if needed, applies migrations to it, then deploys). GitHub Actions does this on every push to the default branch; don't run it unless asked.

## Layout

- `src/pages/`: routes by file path. Pages are prerendered to static files unless they export `prerender = false`.
- `src/pages/api/`: API routes. Each exports `prerender = false` and functions named `GET`, `POST`, … typed `APIRoute`.
- `src/components/`: Astro components. For anything interactive, write plain TypeScript in the component's `<script>`; there is no UI framework, so don't add one unless asked.
- `src/layouts/Layout.astro`: the HTML shell. `src/styles/global.css`: Tailwind 4 (no config file).
- `src/lib/`: code and types shared by pages, API routes and components.
- `migrations/`: D1 migrations, applied in order.
- `project.ts`: the Worker's and the database's names.
- `scripts/`: local migrations and the deploy.
- `cloudflare.config.ts`: the Worker's settings and bindings. This project uses the `cf` CLI, not `wrangler`; there is no `wrangler.toml`.
- `.cloudflare/`: generated. Never edit or commit it.

## Add a variable

1. In `cloudflare.config.ts`, under `env`: `MY_VAR: bindings.text(process.env.MY_VAR || "a default")`.
2. Add `MY_VAR=` to `.env.example` with a comment. `project.ts` loads `.env` locally.
3. In `.github/workflows/deploy.yml`, pass it to the Deploy step: `MY_VAR: ${{ vars.MY_VAR }}`.
4. Read it with `import { env } from "cloudflare:workers"`, then `env.MY_VAR`.

`bindings.text()` values are visible in Cloudflare and in the build. Don't use it for passwords or keys: declare those with `bindings.secret()` and set their values in Cloudflare.

## Change the database

- Run `npm run db:new <name>` and write SQL in the new file. Never edit a migration that has been deployed.
- Deploys apply migrations just before the new code goes live, so the old code must still work with them: add columns first, remove them in a later deploy.
- Use `env.DB.prepare(...).bind(...)`. Never build SQL from strings.
- To start over locally, stop the dev server and delete `.cloudflare/state/`.

## Rules

- Keep `npm run dev` working without a Cloudflare account, and respecting `PORT`.
- Never commit `.env` or secrets.
- Code runs on Workers, not Node.js: use web APIs (`fetch`, `Request`, `crypto`).
