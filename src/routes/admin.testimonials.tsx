import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Area, Check, Field } from "@/components/admin/fields";
import { adminDeleteTestimonial, adminListTestimonials, adminSaveTestimonial } from "@/lib/gym/admin-api";
import type { Testimonial } from "@/lib/gym/types";

export const Route = createFileRoute("/admin/testimonials")({
  component: TestimonialsAdmin,
});

const blank = (): Testimonial => ({
  id: "",
  name: "",
  quote: "",
  rating: null,
  approved: false,
  sortOrder: 0,
});

function TestimonialsAdmin() {
  const [rows, setRows] = useState<Testimonial[] | null>(null);
  const [draft, setDraft] = useState<Testimonial>(blank());
  const [error, setError] = useState("");

  async function load() {
    setRows(await adminListTestimonials());
  }
  useEffect(() => {
    load().catch((caught) => setError(caught instanceof Error ? caught.message : "Could not load testimonials."));
  }, []);

  async function save() {
    setError("");
    try {
      await adminSaveTestimonial({ data: draft });
      await load();
      setDraft(blank());
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not save.");
    }
  }

  if (!rows && !error) return <p className="text-sm text-muted">Loading testimonials…</p>;

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div>
        <h1 className="font-display text-3xl font-extrabold uppercase italic">Testimonials</h1>
        <p className="mt-2 text-sm text-muted">Nothing is shown publicly until you approve it. Do not add reviews the member did not give.</p>
        <ul className="mt-4 divide-y divide-line border border-line">
          {(rows ?? []).length === 0 ? <li className="px-3 py-4 text-sm text-muted">No testimonials yet.</li> : null}
          {(rows ?? []).map((item) => (
            <li key={item.id} className="px-3 py-3 text-sm">
              <button type="button" className="text-left" onClick={() => setDraft(item)}>
                <span className="font-semibold">{item.name}</span>
                <span className="ml-2 text-xs text-lime">{item.approved ? "Approved" : "Hidden"}</span>
                <span className="mt-1 block text-muted">{item.quote}</span>
              </button>
              <button
                type="button"
                className="mt-2 text-xs text-danger"
                onClick={() => {
                  if (!confirm("Remove this testimonial?")) return;
                  void adminDeleteTestimonial({ data: { id: item.id } }).then(load);
                }}
              >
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
        <Field label="Member name" value={draft.name} onChange={(name) => setDraft({ ...draft, name })} />
        <Area label="Their words" value={draft.quote} onChange={(quote) => setDraft({ ...draft, quote })} />
        <Field
          label="Rating 1–5, or blank"
          value={draft.rating == null ? "" : String(draft.rating)}
          onChange={(value) => setDraft({ ...draft, rating: value.trim() ? Number(value) : null })}
        />
        <Check label="Approve for the website" checked={draft.approved} onChange={(approved) => setDraft({ ...draft, approved })} />
        {error ? <p className="text-sm text-danger">{error}</p> : null}
        <button className="pill pill-solid" type="submit">Save testimonial</button>
      </form>
    </div>
  );
}
