import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Area, Check, Field } from "@/components/admin/fields";
import {
  adminDeleteBlock,
  adminDeleteHighlight,
  adminListContent,
  adminSaveBlock,
  adminSaveHighlight,
} from "@/lib/gym/admin-api";
import { ICON_KEYS, type Highlight, type PageBlock } from "@/lib/gym/types";

export const Route = createFileRoute("/admin/content")({
  component: ContentAdmin,
});

function ContentAdmin() {
  const [highlights, setHighlights] = useState<Highlight[]>([]);
  const [blocks, setBlocks] = useState<PageBlock[]>([]);
  const [error, setError] = useState("");
  const [highlight, setHighlight] = useState<Highlight>({
    id: "",
    placement: "why",
    icon: "dumbbell",
    title: "",
    subtitle: "",
    sortOrder: 0,
    published: true,
  });
  const [block, setBlock] = useState<PageBlock>({
    id: "",
    pageSlug: "about",
    title: "",
    body: "",
    sortOrder: 0,
    published: true,
  });

  async function load() {
    const data = await adminListContent();
    setHighlights(data.highlights);
    setBlocks(data.blocks);
  }
  useEffect(() => {
    load().catch((caught) => setError(caught instanceof Error ? caught.message : "Could not load content."));
  }, []);

  return (
    <div className="grid gap-10">
      <div>
        <h1 className="font-display text-3xl font-extrabold uppercase italic">Page content</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted">
          Hero points and the “why choose us” row, plus the about-page sections. Uncheck publish to take a claim off the site.
        </p>
        {error ? <p className="mt-3 text-sm text-danger">{error}</p> : null}
      </div>
      <section className="grid gap-4 lg:grid-cols-2">
        <ul className="divide-y divide-line border border-line">
          {highlights.map((item) => (
            <li key={item.id} className="flex items-center justify-between gap-3 px-3 py-3 text-sm">
              <button type="button" className="text-left" onClick={() => setHighlight(item)}>
                <span className="font-semibold">{item.title}</span>
                <span className="block text-xs text-muted">{item.placement} · {item.published ? "Live" : "Hidden"}</span>
              </button>
              <button type="button" className="text-xs text-danger" onClick={() => void adminDeleteHighlight({ data: { id: item.id } }).then(load)}>
                Delete
              </button>
            </li>
          ))}
        </ul>
        <form
          className="grid gap-3 border border-line bg-graphite p-4"
          onSubmit={(event) => {
            event.preventDefault();
            void adminSaveHighlight({ data: highlight }).then(load).catch((caught) => setError(caught instanceof Error ? caught.message : "Could not save."));
          }}
        >
          <label>
            <span className="field-label">Placement</span>
            <select className="admin-select" value={highlight.placement} onChange={(event) => setHighlight({ ...highlight, placement: event.target.value as "hero" | "why" })}>
              <option value="hero">Hero row</option>
              <option value="why">Why choose us</option>
            </select>
          </label>
          <label>
            <span className="field-label">Icon</span>
            <select className="admin-select" value={highlight.icon} onChange={(event) => setHighlight({ ...highlight, icon: event.target.value })}>
              {ICON_KEYS.map((icon) => (
                <option key={icon}>{icon}</option>
              ))}
            </select>
          </label>
          <Field label="Title" value={highlight.title} onChange={(title) => setHighlight({ ...highlight, title })} />
          <Field label="Second line" value={highlight.subtitle} onChange={(subtitle) => setHighlight({ ...highlight, subtitle })} />
          <Field label="Order" value={String(highlight.sortOrder)} onChange={(value) => setHighlight({ ...highlight, sortOrder: Number(value) || 0 })} />
          <Check label="Published" checked={highlight.published} onChange={(published) => setHighlight({ ...highlight, published })} />
          <button className="pill pill-solid" type="submit">Save point</button>
        </form>
      </section>
      <section className="grid gap-4 lg:grid-cols-2">
        <ul className="divide-y divide-line border border-line">
          {blocks.map((item) => (
            <li key={item.id} className="flex items-center justify-between gap-3 px-3 py-3 text-sm">
              <button type="button" className="text-left" onClick={() => setBlock(item)}>
                <span className="font-semibold">{item.title}</span>
                <span className="block text-xs text-muted">{item.pageSlug}</span>
              </button>
              <button type="button" className="text-xs text-danger" onClick={() => void adminDeleteBlock({ data: { id: item.id } }).then(load)}>
                Delete
              </button>
            </li>
          ))}
        </ul>
        <form
          className="grid gap-3 border border-line bg-graphite p-4"
          onSubmit={(event) => {
            event.preventDefault();
            void adminSaveBlock({ data: block }).then(load).catch((caught) => setError(caught instanceof Error ? caught.message : "Could not save."));
          }}
        >
          <Field label="Page" value={block.pageSlug} onChange={(pageSlug) => setBlock({ ...block, pageSlug })} />
          <Field label="Heading" value={block.title} onChange={(title) => setBlock({ ...block, title })} />
          <Area label="Body" value={block.body} onChange={(body) => setBlock({ ...block, body })} />
          <Check label="Published" checked={block.published} onChange={(published) => setBlock({ ...block, published })} />
          <button className="pill pill-solid" type="submit">Save section</button>
        </form>
      </section>
    </div>
  );
}
