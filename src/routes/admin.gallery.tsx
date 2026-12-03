import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Area, Check, Field, ImagePick } from "@/components/admin/fields";
import { adminDeleteGallery, adminListGallery, adminMoveGallery, adminSaveGallery } from "@/lib/gym/admin-api";
import type { GalleryImage } from "@/lib/gym/types";

export const Route = createFileRoute("/admin/gallery")({
  component: GalleryAdmin,
});

const blank = (): GalleryImage => ({
  id: "",
  src: "",
  alt: "",
  category: "Interior",
  sortOrder: 0,
  published: true,
});

function GalleryAdmin() {
  const [rows, setRows] = useState<GalleryImage[] | null>(null);
  const [draft, setDraft] = useState<GalleryImage>(blank());
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    setRows(await adminListGallery());
  }
  useEffect(() => {
    load().catch((caught) => setError(caught instanceof Error ? caught.message : "Could not load photographs."));
  }, []);

  async function save() {
    setBusy(true);
    setError("");
    try {
      await adminSaveGallery({ data: { ...draft, sortOrder: draft.sortOrder || (rows?.length ?? 0) + 1 } });
      await load();
      setDraft(blank());
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not save.");
    } finally {
      setBusy(false);
    }
  }

  async function move(id: string, direction: "up" | "down") {
    await adminMoveGallery({ data: { id, direction } });
    await load();
  }

  if (!rows && !error) return <p className="text-sm text-muted">Loading gallery…</p>;

  return (
    <div>
      <h1 className="font-display text-3xl font-extrabold uppercase italic">Gallery</h1>
      <p className="mt-2 max-w-2xl text-sm text-muted">
        The photographs on the site are stand-ins until you upload pictures from the gym. Replace them here. They stay in the site database, so they survive a new publish.
      </p>
      {error ? <p className="mt-3 text-sm text-danger">{error}</p> : null}
      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {(rows ?? []).map((image, index) => (
          <article key={image.id} className="border border-line bg-graphite">
            <img src={image.src} alt={image.alt} className="aspect-[4/3] w-full object-cover" />
            <div className="space-y-2 p-3 text-sm">
              <p className="font-semibold">{image.alt}</p>
              <p className="text-xs text-muted">{image.category} · {image.published ? "Visible" : "Hidden"}</p>
              <div className="flex flex-wrap gap-3 text-xs font-semibold">
                <button type="button" className="text-lime" onClick={() => setDraft(image)}>Edit</button>
                <button type="button" disabled={index === 0} onClick={() => void move(image.id, "up")}>Up</button>
                <button type="button" disabled={index === (rows?.length ?? 1) - 1} onClick={() => void move(image.id, "down")}>Down</button>
                <button
                  type="button"
                  className="text-danger"
                  onClick={() => {
                    if (!confirm("Remove this photograph?")) return;
                    void adminDeleteGallery({ data: { id: image.id } }).then(load);
                  }}
                >
                  Delete
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
      <form
        className="mt-8 grid max-w-xl gap-3 border border-line p-4"
        onSubmit={(event) => {
          event.preventDefault();
          void save();
        }}
      >
        <h2 className="font-display text-xl font-extrabold uppercase italic">{draft.id ? "Edit photograph" : "Add photograph"}</h2>
        <Field label="Alt text" value={draft.alt} onChange={(alt) => setDraft({ ...draft, alt })} />
        <Field label="Category" value={draft.category} onChange={(category) => setDraft({ ...draft, category })} />
        <Area label="Image address" value={draft.src.startsWith("data:") ? "Uploaded photo ready" : draft.src} onChange={(src) => setDraft({ ...draft, src })} />
        <ImagePick onPick={(src) => setDraft({ ...draft, src })} />
        <Check label="Show on the website" checked={draft.published} onChange={(published) => setDraft({ ...draft, published })} />
        <div className="flex gap-3">
          <button className="pill pill-solid" type="submit" disabled={busy}>{busy ? "Saving…" : "Save photograph"}</button>
          {draft.id ? (
            <button type="button" className="pill pill-ghost" onClick={() => setDraft(blank())}>Cancel</button>
          ) : null}
        </div>
      </form>
    </div>
  );
}
