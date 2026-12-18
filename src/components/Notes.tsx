import { useEffect, useState, type SubmitEvent } from "react";
import type { Note } from "../lib/notes";

async function call<T>(path: string, init?: RequestInit): Promise<T> {
  // Always JSON: Astro refuses bodyless writes when a proxy changes the address.
  const response = await fetch(path, { ...init, headers: { "Content-Type": "application/json" } });
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { error?: string } | null;
    throw new Error(body?.error ?? `The API answered ${response.status}`);
  }
  return (response.status === 204 ? undefined : await response.json()) as T;
}

// A React island: interactive in the browser, saving to D1 through the site's own API.
export default function Notes() {
  const [notes, setNotes] = useState<Note[] | null>(null);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : String(problem));
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    void run(async () => setNotes(await call<Note[]>("/api/notes")));
  }, []);

  function add(event: SubmitEvent) {
    event.preventDefault();
    void run(async () => {
      const note = await call<Note>("/api/notes", {
        method: "POST",
        body: JSON.stringify({ text }),
      });
      setNotes((current) => [note, ...(current ?? [])]);
      setText("");
    });
  }

  function remove(id: number) {
    void run(async () => {
      await call(`/api/notes/${id}`, { method: "DELETE" });
      setNotes((current) => (current ?? []).filter((note) => note.id !== id));
    });
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="font-semibold">Notes</h2>
      <form onSubmit={add} className="mt-4 flex gap-2">
        <input
          value={text}
          onChange={(event) => setText(event.target.value)}
          maxLength={500}
          required
          aria-label="New note"
          placeholder="Write a note"
          className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <button
          disabled={busy}
          className="rounded-lg bg-orange-700 px-4 py-2 text-sm font-medium text-white hover:bg-orange-800 disabled:opacity-60"
        >
          Add
        </button>
      </form>
      {error && <p role="alert" className="mt-3 text-sm text-red-600">{error}</p>}
      {notes?.length === 0 && <p className="mt-4 text-sm text-slate-600">No notes yet.</p>}
      <ul className="mt-4 divide-y divide-slate-100">
        {notes?.map((note) => (
          <li key={note.id} className="flex items-start justify-between gap-4 py-3 text-sm">
            <span className="min-w-0 break-words">{note.text}</span>
            <button
              type="button"
              onClick={() => remove(note.id)}
              disabled={busy}
              aria-label={`Delete note: ${note.text}`}
              className="text-slate-500 hover:text-red-600"
            >
              Delete
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
