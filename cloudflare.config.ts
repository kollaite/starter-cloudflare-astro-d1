import { bindings, defineConfig } from "cf/config";
import * as entrypoint from "@astrojs/cloudflare/entrypoints/server" with { type: "cf-worker" };
import { databaseName, localDatabaseId, workerName } from "./project.ts";

// The Worker: its name, settings and bindings (variables, D1, KV, R2…).
// https://developers.cloudflare.com/cf/projects/cloudflare-config/
export default defineConfig({
  worker: {
    name: workerName,
    compatibilityDate: "2026-12-16",
    compatibilityFlags: ["global_fetch_strictly_public"],
    entrypoint,
    env: {
      ASSETS: bindings.assets(),
      // The database, read in code as `env.DB`. `npm run deploy` fills in the real id.
      DB: bindings.d1({ name: databaseName, id: process.env.D1_DATABASE_ID || localDatabaseId }),
      // A plain variable, read in code as `env.APP_NAME` (import { env } from "cloudflare:workers").
      APP_NAME: bindings.text(process.env.APP_NAME || "Astro on Cloudflare"),
    },
    observability: {
      enabled: true,
    },
  },
});
