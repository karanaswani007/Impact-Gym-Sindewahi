import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { SiteShell } from "@/components/site/shell";
import { getPublicSite } from "@/lib/gym/public-api";
import { linesOf } from "@/lib/gym/format";
import { pageHead } from "@/lib/gym/seo";

export const Route = createFileRoute("/programs/$slug")({
  loader: async ({ params }) => {
    const site = await getPublicSite();
    const program = site.programs.find((item) => item.slug === params.slug);
    if (!program) throw notFound();
    return { site, program };
  },
  head: ({ loaderData }) =>
    pageHead(
      loaderData?.site,
      loaderData ? `${loaderData.program.name} | IMPACT UNISEX GYM` : "Program",
      loaderData?.program.summary || "Training program at IMPACT UNISEX GYM, Sindewahi.",
      loaderData ? `/programs/${loaderData.program.slug}` : "/programs",
    ),
  component: ProgramDetail,
});

function ProgramDetail() {
  const { site, program } = Route.useLoaderData();
  const benefits = linesOf(program.benefits);
  return (
    <SiteShell site={site}>
      <article>
        {program.image ? (
          <img src={program.image} alt="" className="h-72 w-full object-cover sm:h-96" />
        ) : null}
        <div className="px-5 py-12 sm:px-10 lg:px-14">
          <p className="text-xs font-semibold tracking-brand text-lime">PROGRAM</p>
          <h1 className="mt-3 font-display text-4xl font-extrabold uppercase italic sm:text-6xl">{program.name}</h1>
          <p className="mt-4 max-w-2xl text-lg text-muted">{program.summary}</p>
          {program.description ? <p className="mt-6 max-w-2xl leading-relaxed">{program.description}</p> : null}
          <dl className="mt-8 grid max-w-xl gap-4 text-sm sm:grid-cols-2">
            {program.audience ? (
              <div>
                <dt className="field-label">Who it is for</dt>
                <dd>{program.audience}</dd>
              </div>
            ) : null}
            {program.duration ? (
              <div>
                <dt className="field-label">Duration</dt>
                <dd>{program.duration}</dd>
              </div>
            ) : null}
            {program.price ? (
              <div>
                <dt className="field-label">Price</dt>
                <dd className="text-lime">{program.price}</dd>
              </div>
            ) : null}
          </dl>
          {benefits.length > 0 ? (
            <ul className="mt-8 max-w-xl space-y-2">
              {benefits.map((benefit) => (
                <li key={benefit} className="border-l-2 border-lime pl-3 text-sm">
                  {benefit}
                </li>
              ))}
            </ul>
          ) : null}
          <Link to="/membership" className="pill pill-solid mt-10">
            Enquire about this program
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </article>
    </SiteShell>
  );
}
