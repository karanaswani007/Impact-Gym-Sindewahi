import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { SiteShell } from "@/components/site/shell";
import { getPublicSite } from "@/lib/gym/public-api";
import { pageHead } from "@/lib/gym/seo";

export const Route = createFileRoute("/about")({
  loader: () => getPublicSite(),
  head: ({ loaderData }) =>
    pageHead(
      loaderData,
      "About IMPACT UNISEX GYM | Sindewahi",
      "IMPACT UNISEX GYM is a unisex fitness gym in Sindewahi, Chandrapur, at Rukmini Complex on Nawargaon Road.",
      "/about",
    ),
  component: AboutPage,
});

function AboutPage() {
  const site = Route.useLoaderData();
  const { settings, blocks, gallery } = site;
  return (
    <SiteShell site={site}>
      <header className="border-b border-line bg-graphite px-5 py-16 sm:px-10 lg:px-14">
        <p className="text-xs font-semibold tracking-brand text-lime">ABOUT US</p>
        <h1 className="mt-3 max-w-4xl font-display text-4xl font-extrabold uppercase italic sm:text-6xl">
          {settings.aboutTitle} <span className="text-lime">{settings.aboutAccent}</span>
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted">{settings.aboutBody}</p>
      </header>
      <section className="grid gap-10 px-5 py-14 sm:px-10 lg:grid-cols-2 lg:px-14">
        <img src={settings.aboutImage} alt="Training floor with dumbbell racks" className="clip-photo aspect-[16/10] w-full object-cover" />
        <div className="grid gap-8">
          {blocks
            .filter((block) => block.pageSlug === "about")
            .map((block) => (
              <article key={block.id}>
                <h2 className="font-display text-2xl font-extrabold uppercase italic">{block.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted sm:text-base">{block.body}</p>
              </article>
            ))}
          <Link to="/contact" className="pill pill-solid w-fit">
            Contact the gym
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>
      {gallery.length > 0 ? (
        <section className="grid grid-cols-2 border-t border-line md:grid-cols-3">
          {gallery.slice(0, 3).map((image) => (
            <img key={image.id} src={image.src} alt={image.alt} loading="lazy" className="aspect-[4/3] h-full w-full object-cover" />
          ))}
        </section>
      ) : null}
    </SiteShell>
  );
}
