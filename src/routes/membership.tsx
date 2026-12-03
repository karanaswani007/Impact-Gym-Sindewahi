import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/site/shell";
import { EnquiryForm } from "@/components/site/enquiry-form";
import { getPublicSite } from "@/lib/gym/public-api";
import { joinLink, linesOf } from "@/lib/gym/format";
import { pageHead } from "@/lib/gym/seo";

export const Route = createFileRoute("/membership")({
  loader: () => getPublicSite(),
  head: ({ loaderData }) =>
    pageHead(
      loaderData,
      "Membership | IMPACT UNISEX GYM Sindewahi",
      "Ask IMPACT UNISEX GYM in Sindewahi about current membership options. This page sends an enquiry. It does not take payment.",
      "/membership",
    ),
  component: MembershipPage,
});

function MembershipPage() {
  const site = Route.useLoaderData();
  const { plans, settings } = site;
  return (
    <SiteShell site={site}>
      <header className="border-b border-line bg-graphite px-5 py-16 sm:px-10 lg:px-14">
        <p className="text-xs font-semibold tracking-brand text-lime">MEMBERSHIP</p>
        <h1 className="mt-3 max-w-3xl font-display text-4xl font-extrabold uppercase italic sm:text-6xl">
          Your fitness journey starts here.
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted">
          Plans appear here only after the gym publishes a price and what is included. Until then, enquire and the team will share what is currently available.
        </p>
      </header>
      <section className="px-5 py-12 sm:px-10 lg:px-14">
        {plans.length === 0 ? (
          <p className="max-w-2xl text-lg leading-relaxed">
            No membership prices are published yet. Nothing on this page is a quote or an offer to sell a plan online.
          </p>
        ) : (
          <div className="grid gap-4 lg:grid-cols-3">
            {plans.map((plan) => (
              <article key={plan.id} className={plan.featured ? "border border-lime bg-panel p-6" : "border border-line p-6"}>
                {plan.featured ? <p className="text-xs font-bold tracking-brand text-lime">FEATURED</p> : null}
                <h2 className="mt-2 font-display text-2xl font-extrabold uppercase italic">{plan.name}</h2>
                {plan.durationLabel ? <p className="mt-1 text-sm text-muted">{plan.durationLabel}</p> : null}
                {plan.price ? <p className="mt-4 font-display text-3xl font-extrabold text-lime">{plan.price}</p> : null}
                {plan.discount ? <p className="text-sm text-muted">{plan.discount}</p> : null}
                {plan.description ? <p className="mt-4 text-sm leading-relaxed text-muted">{plan.description}</p> : null}
                {linesOf(plan.benefits).length > 0 ? (
                  <ul className="mt-4 space-y-2 text-sm">
                    {linesOf(plan.benefits).map((benefit) => (
                      <li key={benefit}>{benefit}</li>
                    ))}
                  </ul>
                ) : null}
                <a href={joinLink(settings.whatsapp)} target="_blank" rel="noreferrer" className="mt-6 inline-block text-sm font-semibold text-lime">
                  Ask on WhatsApp
                </a>
              </article>
            ))}
          </div>
        )}
      </section>
      <section id="enquire" className="grid gap-10 border-t border-line px-5 py-14 sm:px-10 lg:grid-cols-[0.8fr_1.2fr] lg:px-14">
        <div>
          <p className="text-xs font-semibold tracking-brand text-lime">ENQUIRE</p>
          <h2 className="mt-3 font-display text-3xl font-extrabold uppercase italic">Tell the gym what you want.</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Share your name, mobile number and goal. The gym replies by phone or WhatsApp. You are not checking out.
          </p>
        </div>
        <EnquiryForm category="membership" plans={plans} whatsapp={settings.whatsapp} />
      </section>
    </SiteShell>
  );
}
