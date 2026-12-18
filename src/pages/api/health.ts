import type { APIRoute } from "astro";
import { env } from "cloudflare:workers";

export const prerender = false;

// GET /api/health: is the database answering?
export const GET: APIRoute = async () => {
  try {
    await env.DB.prepare("SELECT 1").first();
    return Response.json({ ok: true });
  } catch (error) {
    console.error(error);
    return Response.json({ ok: false }, { status: 503 });
  }
};
