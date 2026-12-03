import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { SiteShell } from "@/components/site/shell";
import { getPublicSite } from "@/lib/gym/public-api";
import { pageHead } from "@/lib/gym/seo";
import type { GalleryImage } from "@/lib/gym/types";

export const Route = createFileRoute("/gallery")({
  loader: () => getPublicSite(),
  head: ({ loaderData }) =>
    pageHead(
      loaderData,
      "Gallery | IMPACT UNISEX GYM Sindewahi",
      "Photographs from the training floor style of IMPACT UNISEX GYM in Sindewahi. The owner can replace these with photos from the gym.",
      "/gallery",
    ),
  component: GalleryPage,
});

function GalleryPage() {
  const site = Route.useLoaderData();
  const images = site.gallery;
  const categories = ["All", ...Array.from(new Set(images.map((image) => image.category)))];
  const [filter, setFilter] = useState("All");
  const [active, setActive] = useState<GalleryImage | null>(null);
  const visible = filter === "All" ? images : images.filter((image) => image.category === filter);

  useEffect(() => {
    if (!active) return;
    const current = active;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setActive(null);
      if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
        const index = visible.findIndex((image) => image.id === current.id);
        const next = event.key === "ArrowRight" ? index + 1 : index - 1;
        const image = visible[next];
        if (image) setActive(image);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, visible]);

  return (
    <SiteShell site={site}>
      <header className="border-b border-line bg-graphite px-5 py-16 sm:px-10 lg:px-14">
        <p className="text-xs font-semibold tracking-brand text-lime">GALLERY</p>
        <h1 className="mt-3 font-display text-4xl font-extrabold uppercase italic sm:text-6xl">Explore our gym.</h1>
        <p className="mt-5 max-w-2xl text-muted">
          A look at the kind of training floor IMPACT is building its presence around. The owner can upload the gym’s own photographs from the dashboard.
        </p>
        <div className="mt-8 flex flex-wrap gap-2">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setFilter(category)}
              className={filter === category ? "pill pill-solid min-h-11" : "pill pill-ghost min-h-11"}
            >
              {category}
            </button>
          ))}
        </div>
      </header>
      {visible.length === 0 ? (
        <p className="px-5 py-16 text-muted sm:px-10">No photographs in this category yet.</p>
      ) : (
        <div className="columns-1 gap-3 px-3 py-3 sm:columns-2 lg:columns-3">
          {visible.map((image) => (
            <button key={image.id} type="button" className="mb-3 block w-full" onClick={() => setActive(image)}>
              <img src={image.src} alt={image.alt} loading="lazy" className="w-full object-cover" />
            </button>
          ))}
        </div>
      )}
      <AnimatePresence>
        {active ? (
          <motion.div
            className="fixed inset-0 z-50 grid place-items-center bg-ink/95 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label={active.alt}
            onClick={() => setActive(null)}
          >
            <button type="button" className="absolute top-4 right-4 grid size-11 place-items-center text-fg" aria-label="Close">
              <X />
            </button>
            <img src={active.src} alt={active.alt} className="max-h-[85vh] max-w-full object-contain" onClick={(event) => event.stopPropagation()} />
          </motion.div>
        ) : null}
      </AnimatePresence>
    </SiteShell>
  );
}
