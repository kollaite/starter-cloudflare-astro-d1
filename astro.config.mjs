// @ts-check
import { defineConfig } from "astro/config";
import cloudflare from "@astrojs/cloudflare";
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  // Images are optimized at build time and sessions are off, so a deploy creates nothing you didn't ask for.
  // To turn them on: https://docs.astro.build/en/guides/integrations-guide/cloudflare/
  adapter: cloudflare({ imageService: "compile" }),
  session: false,
  integrations: [react()],
  server: {
    // PORT is honoured so hosted previews (such as Kollaite's Studio, which sets PORT=3000) can run it.
    port: Number(process.env.PORT) || 4321,
    host: true,
    // The dev server answers on any address, so previews behind a proxy aren't refused.
    allowedHosts: true,
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
