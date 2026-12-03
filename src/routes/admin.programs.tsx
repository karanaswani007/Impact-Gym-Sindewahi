import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { adminDeleteProgram, adminListPrograms, adminSaveProgram } from "@/lib/gym/admin-api";
import { slugify } from "@/lib/gym/format";
import type { Program } from "@/lib/gym/types";
import { Area, Check, Field, ImagePick } from "@/components/admin/fields";

export const Route = createFileRoute("/admin/programs")({
  component: ProgramsAdmin,
});

const blank = (): Program => ({
  id: "",
  slug: "",
  name: "",
  summary: "",
  description: "",
  audience: "",
  benefits: "",
  duration: "",
  price: "",
  image: "",
  published: false,
  sortOrder: 0,
});

function ProgramsAdmin() {
  const [rows, setRows] = useState<Program[] | null>(null);
  const [draft, setDraft] = useState<Program>(blank());
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    setRows(await adminListPrograms());
  }
  useEffect(() => {
    load().catch((caught) => setError(caught instanceof Error ? caught.message : "Could not load programs."));
  }, []);

  function edit(program: Program) {
    setDraft(program);
    setError("");
  }

  async function save() {
    setBusy(true);
    setError("");
    try {
      const slug = draft.slug || slugify(draft.name);
      await adminSaveProgram({ data: { ...draft, slug, id: draft.id } });
      await load();
      setDraft(blank());
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not save.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: string) {
    if (!confirm("Delete this program?")) return;
    await adminDeleteProgram({ data: { id } });
    await load();
  }

  if (!rows && !error) return <p className="text-sm text-muted">Loading programs…</p>;

  return (
    <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
      <div>
        <h1 className="font-display text-3xl font-extrabold uppercase italic">Programs</h1>
        <p className="mt-2 text-sm text-muted">Drafts stay hidden. Publish only what the gym actually offers. Leave price blank if it is not confirmed.</p>
        <button type="button" className="mt-4 text-sm font-semibold text-lime" onClick={() => setDraft(blank())}>
          New program
        </button>
        <ul className="mt-4 divide-y divide-line border border-line">
          {(rows ?? []).map((program) => (
            <li key={program.id} className="flex items-center justify-between gap-2 px-3 py-3 text-sm">
              <button type="button" className="text-left" onClick={() => edit(program)}>
                <span className="font-semibold">{program.name}</span>
                <span className="block text-xs text-muted">{program.published ? "Published" : "Draft"}</span>
              </button>
              <button type="button" className="text-xs text-danger" onClick={() => void remove(program.id)}>
                Delete
              </button>
            </li>
          ))}
        </ul>
      </div>
      <form
        className="grid gap-3 border border-line bg-graphite p-4"
        onSubmit={(event) => {
          event.preventDefault();
          void save();
        }}
      >
        <Field label="Name" value={draft.name} onChange={(name) => setDraft({ ...draft, name, slug: draft.id ? draft.slug : slugify(name) })} />
        <Field label="Link slug" value={draft.slug} onChange={(slug) => setDraft({ ...draft, slug })} />
        <Field label="Short summary" value={draft.summary} onChange={(summary) => setDraft({ ...draft, summary })} />
        <Area label="Description" value={draft.description} onChange={(description) => setDraft({ ...draft, description })} />
        <Field label="Who it is for" value={draft.audience} onChange={(audience) => setDraft({ ...draft, audience })} />
        <Area label="Benefits, one per line" value={draft.benefits} onChange={(benefits) => setDraft({ ...draft, benefits })} />
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Duration" value={draft.duration} onChange={(duration) => setDraft({ ...draft, duration })} />
          <Field label="Price" value={draft.price} onChange={(price) => setDraft({ ...draft, price })} />
        </div>
        <Field label="Image URL" value={draft.image} onChange={(image) => setDraft({ ...draft, image })} />
        <ImagePick onPick={(image) => setDraft({ ...draft, image })} />
        <Check label="Publish on the website" checked={draft.published} onChange={(published) => setDraft({ ...draft, published })} />
        <Field label="Order" value={String(draft.sortOrder)} onChange={(value) => setDraft({ ...draft, sortOrder: Number(value) || 0 })} />
        {error ? <p className="text-sm text-danger">{error}</p> : null}
        <button className="pill pill-solid" disabled={busy} type="submit">
          {busy ? "Saving…" : "Save program"}
        </button>
      </form>
    </div>
  );
}
