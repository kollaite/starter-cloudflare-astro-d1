# Cloudflare + Astro + D1

An app on Cloudflare Workers with a database: Astro, React, Tailwind and D1 (SQLite). It comes with a small notes example.

## Run it

You need [Node.js](https://nodejs.org) 22.23.4 or newer. You don't need a Cloudflare account.

```sh
npm install
npm run dev
```

Open http://localhost:4321. Set `PORT` to use another port.

The database runs on your computer, in `.cloudflare/`. `npm run dev` creates its tables.

## Change it

- `src/pages/index.astro`: the home page. Every file in `src/pages/` is a route.
- `src/pages/api/notes/`: the notes API, reading and writing D1.
- `src/components/Notes.tsx`: the React component that uses it.
- `migrations/`: the database's tables.

To change the database, run `npm run db:new add_tags`, write SQL in the new file, and restart `npm run dev`.

## Deploy

Every push to the default branch deploys. Set it up once:

1. In Cloudflare, open **Workers & Pages**. On a new account this sets up your free `workers.dev` address. Copy the **Account ID** there.
2. [Create an API token](https://dash.cloudflare.com/profile/api-tokens) from the **Edit Cloudflare Workers** template, then **Add more** › Account › **D1** › **Edit**.
3. In your GitHub repository, open **Settings › Secrets and variables › Actions** and add two secrets: `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`.
4. Push, or run **Check and deploy** from the **Actions** tab.

The first deploy creates the Worker and its database, named after your repository. The site's address is in the deploy log. Until the secrets are there, the deploy is skipped.

**To choose the name yourself,** replace `process.env.WORKER_NAME || "…"` in `project.ts` with your own. Do this before renaming the repository, or before running `npm run deploy` from your computer. A new name means a new Worker and a new, empty database.

**To use your own domain,** add `domains: ["example.com"]` to the worker in `cloudflare.config.ts`. The domain has to be in the same Cloudflare account.

## Variables

`APP_NAME` shows how a variable works. For this computer, copy `.env.example` to `.env`. For deploys, add a repository **variable** named `APP_NAME` in GitHub. To add another, follow [CLAUDE.md](CLAUDE.md#add-a-variable).

## License

[MIT](LICENSE)
