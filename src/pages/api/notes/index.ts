import type { APIRoute } from "astro";
import { env } from "cloudflare:workers";
import type { Note } from "../../../lib/notes";

export const prerender = false;

const MAX_LENGTH = 500;

// GET /api/notes: newest first.
export const GET: APIRoute = async () => {
  const { results } = await env.DB.prepare(
    "SELECT id, text, created_at FROM notes ORDER BY id DESC LIMIT 100",
  ).all<Note>();
  return Response.json(results);
};

// POST /api/notes { "text": "..." }
export const POST: APIRoute = async ({ request }) => {
  const body = (await request.json().catch(() => null)) as { text?: unknown } | null;
  const text = typeof body?.text === "string" ? body.text.trim() : "";
  if (!text) return Response.json({ error: "Write something first" }, { status: 400 });
  if (text.length > MAX_LENGTH) {
    return Response.json({ error: `Keep it under ${MAX_LENGTH} characters` }, { status: 400 });
  }

  const note = await env.DB.prepare("INSERT INTO notes (text) VALUES (?) RETURNING id, text, created_at")
    .bind(text)
    .first<Note>();
  return Response.json(note, { status: 201 });
};
