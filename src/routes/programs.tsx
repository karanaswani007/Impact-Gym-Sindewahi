import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { SiteShell } from "@/components/site/shell";
import { getPublicSite } from "@/lib/gym/public-api";
import { pageHead } from "@/lib/gym/seo";

export const Route = createFileRoute("/programs")({
  loader: () => getPublicSite(),
  head: ({ loaderData }) =>
    pageHead(
      loaderData,
      "Training programs | IMPACT UNISEX GYM Sindewahi",
      "Training programs at IMPACT UNISEX GYM, Sindewahi. Only confirmed programs are listed. Enquire for what is available now.",
      "/programs",
    ),
  component: ProgramsPage,
});

function ProgramsPage() {
  const site = Route.useLoaderData();
  const { programs, settings } = site;
  return (
    <SiteShell site={site}>
      <header className="border-b border-line bg-graphite px-5 py-16 sm:px-10 lg:px-14">
        <p className="text-xs font-semibold tracking-brand text-lime">PROGRAMS</p>
        <h1 className="mt-3 font-display text-4xl font-extrabold uppercase italic sm:text-6xl">Train with intent.</h1>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted">
          {settings.gymName} publishes a program only after it is confirmed. If nothing is listed yet, send an enquiry and the gym will tell you what is available.
        </p>
      </header>
      {programs.length === 0 ? (
        <section className="px-5 py-16 sm:px-10 lg:px-14">
          <p className="max-w-xl text-lg leading-relaxed text-muted">
            No programs are published right now. Membership options and coaching details are shared directly by the gym.
          </p>
          <Link to="/membership" className="pill pill-solid mt-8">
            Enquire about training
            <ArrowRight className="size-4" />
          </Link>
        </section>
      ) : (
        <section className="divide-y divide-line">
          {programs.map((program, index) => (
            <article key={program.id} className="grid items-center gap-6 px-5 py-10 sm:px-10 lg:grid-cols-2 lg:px-14">
              {program.image ? (
                <img
                  src={program.image}
                  alt=""
                  className={`aspect-[16/10] w-full object-cover ${index % 2 ? "lg:order-2" : ""}`}
                />
              ) : null}
              <div>
                <h2 className="font-display text-3xl font-extrabold uppercase italic">{program.name}</h2>
                <p className="mt-3 text-muted">{program.summary}</p>
                {program.price ? <p className="mt-3 font-semibold text-lime">{program.price}</p> : null}
                <Link to="/programs/$slug" params={{ slug: program.slug }} className="pill pill-ghost mt-6">
                  View program
                  <ArrowRight className="size-4" />
                </Link>
              </div>
            </article>
          ))}
        </section>
      )}
    </SiteShell>
  );
}
