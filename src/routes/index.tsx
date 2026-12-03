import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, CirclePlay } from "lucide-react";
import { SiteShell } from "@/components/site/shell";
import { BrandIcon } from "@/components/site/icons";
import { getPublicSite } from "@/lib/gym/public-api";
import { fullAddress, mapsEmbed, telHref } from "@/lib/gym/format";
import { pageHead } from "@/lib/gym/seo";

export const Route = createFileRoute("/")({
  loader: () => getPublicSite(),
  head: ({ loaderData }) =>
    pageHead(
      loaderData,
      loaderData?.settings.seoTitle ?? "IMPACT UNISEX GYM",
      loaderData?.settings.seoDescription ?? "Unisex gym in Sindewahi, Chandrapur.",
      "/",
    ),
  component: HomePage,
});

function HomePage() {
  const site = Route.useLoaderData();
  const { settings, highlights, gallery, testimonials } = site;
  const heroPoints = highlights.filter((item) => item.placement === "hero");
  const reasons = highlights.filter((item) => item.placement === "why");
  const schema = {
    "@context": "https://schema.org",
    "@type": "ExerciseGym",
    name: settings.gymName,
    description: settings.seoDescription,
    telephone: settings.phone,
    url: site.origin || undefined,
    hasMap: settings.mapsUrl,
    address: {
      "@type": "PostalAddress",
      streetAddress: settings.addressLine,
      addressLocality: settings.city,
      addressRegion: settings.region,
      postalCode: settings.postalCode,
      addressCountry: "IN",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: settings.latitude,
      longitude: settings.longitude,
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
        opens: "05:00",
        closes: "21:00",
      },
    ],
  };

  return (
    <SiteShell site={site}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      <section className="relative overflow-hidden border-b border-line bg-ink">
        <img src="/images/hero-bg.jpg" alt="" className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-40" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-ink via-ink/88 to-ink/25" />
        <p className="write-vertical pointer-events-none absolute top-1/2 right-3 z-10 hidden -translate-y-1/2 text-xs font-semibold tracking-brand text-muted lg:block">
          FITNESS · STRENGTH · WELLNESS
        </p>
        <div className="relative grid lg:min-h-[calc(100svh-4.6rem)] lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
          <div className="flex flex-col justify-center px-5 py-14 sm:px-10 lg:px-14 lg:py-16">
            <p className="flex items-center gap-3 text-xs font-semibold tracking-brand text-fg">
              <span className="h-px w-8 bg-fg/80" />
              {settings.heroKicker}
              <span className="h-px w-8 bg-fg/80" />
            </p>
            <h1 className="mt-5 font-display text-display font-extrabold uppercase italic">
              <span className="block">{settings.heroLine1}</span>
              <span className="block text-lime">{settings.heroLine2}</span>
              <span className="block">{settings.heroLine3}</span>
            </h1>
            <p className="mt-5 max-w-md text-base text-muted sm:text-lg">{settings.heroSub}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link to="/membership" className="pill pill-solid">
                Join the Gym
                <ArrowRight className="size-4" />
              </Link>
              <Link to="/gallery" className="pill pill-ghost">
                <CirclePlay className="size-4" />
                Explore our gym
              </Link>
            </div>
            <ul className="mt-10 grid gap-4 sm:grid-cols-3">
              {heroPoints.map((point) => (
                <li key={point.id} className="flex items-center gap-3 border-line sm:border-l sm:pl-4 sm:first:border-l-0 sm:first:pl-0">
                  <BrandIcon name={point.icon} className="size-6 text-lime" />
                  <span className="text-sm leading-tight font-semibold">
                    {point.title}
                    <span className="block font-medium text-muted">{point.subtitle}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <div className="relative min-h-80 lg:min-h-full">
            <img
              src={settings.heroImage}
              alt="Athletes training with dumbbells"
              className="fade-left h-full max-h-[70vh] w-full object-cover object-[center_15%] lg:absolute lg:inset-0 lg:max-h-none"
            />
          </div>
        </div>
      </section>

      <section className="border-b border-line bg-graphite">
        <div className="grid items-center gap-10 px-5 py-16 sm:px-10 lg:grid-cols-[1.05fr_0.95fr_1.15fr] lg:px-14 lg:py-20">
          <div className="relative">
            <span className="absolute top-10 -left-1 hidden h-24 w-1.5 bg-lime sm:block" />
            <span className="absolute -bottom-1 left-10 hidden h-1.5 w-24 bg-lime sm:block" />
            <img src={settings.aboutImage} alt="Dumbbell racks on the training floor" className="clip-photo aspect-[16/10] w-full object-cover" />
          </div>
          <div>
            <p className="flex items-center gap-3 text-xs font-semibold tracking-brand text-lime">
              <span className="h-px w-6 bg-lime" />
              {settings.aboutKicker}
            </p>
            <h2 className="mt-3 font-display text-3xl font-extrabold uppercase italic sm:text-4xl">
              {settings.aboutTitle} <span className="text-lime">{settings.aboutAccent}</span>
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base">{settings.aboutBody}</p>
            <Link to="/about" className="pill pill-solid mt-6">
              Learn More
              <ArrowRight className="size-4" />
            </Link>
          </div>
          <div className="lg:border-l lg:border-line lg:pl-10">
            <h2 className="font-display text-3xl font-extrabold uppercase italic sm:text-4xl">
              Why <span className="text-lime">choose us?</span>
            </h2>
            <ul className="mt-8 grid grid-cols-2 gap-6">
              {reasons.map((reason) => (
                <li key={reason.id} className="text-center">
                  <BrandIcon name={reason.icon} className="mx-auto size-8 text-lime" />
                  <p className="mt-3 text-sm leading-tight font-semibold">
                    {reason.title}
                    <span className="block font-medium text-muted">{reason.subtitle}</span>
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {gallery.length > 0 ? (
        <section className="border-b border-line bg-ink">
          <div className="flex items-end justify-between gap-4 px-5 py-8 sm:px-10 lg:px-14">
            <div>
              <p className="text-xs font-semibold tracking-brand text-lime">INSIDE THE GYM</p>
              <h2 className="mt-2 font-display text-3xl font-extrabold uppercase italic">The floor</h2>
            </div>
            <Link to="/gallery" className="text-sm font-semibold text-lime">
              Open gallery
            </Link>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4">
            {gallery.slice(0, 4).map((image) => (
              <Link key={image.id} to="/gallery" className="group relative aspect-[4/3] overflow-hidden">
                <img src={image.src} alt={image.alt} loading="lazy" className="h-full w-full object-cover transition duration-300 group-hover:scale-105" />
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {testimonials.length > 0 ? (
        <section className="border-b border-line px-5 py-16 sm:px-10 lg:px-14">
          <p className="text-xs font-semibold tracking-brand text-lime">FROM MEMBERS</p>
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {testimonials.map((item) => (
              <blockquote key={item.id} className="border-l-2 border-lime pl-4">
                <p className="text-base leading-relaxed">“{item.quote}”</p>
                <footer className="mt-3 text-sm text-muted">{item.name}</footer>
              </blockquote>
            ))}
          </div>
        </section>
      ) : null}

      <section className="relative overflow-hidden border-b border-line">
        <img src={settings.journeyImage} alt="" className="absolute inset-0 h-full w-full object-cover opacity-45" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/80 to-ink" />
        <div className="relative px-5 py-20 text-center sm:px-10">
          <p className="flex items-center justify-center gap-3 text-xs font-semibold tracking-brand text-lime">
            <span className="h-px w-8 bg-lime" />
            {settings.journeyKicker}
            <span className="h-px w-8 bg-lime" />
          </p>
          <h2 className="mt-4 font-display text-4xl font-extrabold uppercase italic sm:text-6xl">
            {settings.journeyTitle} <span className="text-lime">{settings.journeyAccent}</span>
          </h2>
          <Link to="/contact" hash="enquire" className="pill pill-solid mt-8">
            Enquire now
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>

      <section className="grid gap-8 px-5 py-14 sm:px-10 lg:grid-cols-2 lg:px-14">
        <div>
          <p className="text-xs font-semibold tracking-brand text-lime">FIND THE GYM</p>
          <h2 className="mt-3 font-display text-4xl font-extrabold uppercase italic">Sindewahi</h2>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-muted">{fullAddress(settings)}, {settings.country}</p>
          <p className="mt-3 text-sm">
            {settings.hoursWeekday}
            <span className="block text-muted">{settings.hoursSunday}</span>
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <a href={settings.mapsUrl} target="_blank" rel="noreferrer" className="pill pill-solid">
              Get directions
              <ArrowRight className="size-4" />
            </a>
            <a href={telHref(settings.phone)} className="pill pill-ghost">
              {settings.phoneDisplay}
            </a>
          </div>
        </div>
        <div className="min-h-72 overflow-hidden border border-line">
          <iframe
            title="Map showing IMPACT UNISEX GYM in Sindewahi"
            src={mapsEmbed(settings.latitude, settings.longitude)}
            className="h-full min-h-72 w-full"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </section>
    </SiteShell>
  );
}
