// Shared by cloudflare.config.ts and scripts/.
import { existsSync } from "node:fs";

// Values in .env (copied from .env.example) are for this computer only.
if (existsSync(".env")) process.loadEnvFile(".env");

// The deploy workflow sets WORKER_NAME to the repository's name, so every copy of this
// starter deploys as its own Worker. Write a fixed name here to choose your own.
export const workerName = process.env.WORKER_NAME || "starter-cloudflare-astro-d1";

// The database's name in Cloudflare. `npm run deploy` creates it the first time.
export const databaseName = `${workerName}-db`;

// Names the local copy under .cloudflare/. It isn't a real database in Cloudflare.
export const localDatabaseId = "00000000-0000-4000-8000-000000000001";
