import type { APIRoute } from "astro";
import { env } from "cloudflare:workers";

export const prerender = false;

// DELETE /api/notes/:id
export const DELETE: APIRoute = async ({ params }) => {
  const id = Number(params.id);
  if (!Number.isInteger(id)) return Response.json({ error: "Not found" }, { status: 404 });
  const { meta } = await env.DB.prepare("DELETE FROM notes WHERE id = ?").bind(id).run();
  if (!meta.changes) return Response.json({ error: "Not found" }, { status: 404 });
  return new Response(null, { status: 204 });
};
