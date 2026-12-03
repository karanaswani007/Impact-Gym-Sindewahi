import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/site/shell";
import { EnquiryForm } from "@/components/site/enquiry-form";
import { getPublicSite } from "@/lib/gym/public-api";
import { fullAddress, joinLink, mapsEmbed, telHref } from "@/lib/gym/format";
import { pageHead } from "@/lib/gym/seo";

export const Route = createFileRoute("/contact")({
  loader: () => getPublicSite(),
  head: ({ loaderData }) =>
    pageHead(
      loaderData,
      "Contact IMPACT UNISEX GYM | Sindewahi",
      "Call, WhatsApp or enquire at IMPACT UNISEX GYM, Rukmini Complex, Nawargaon Road, Sindewahi, Chandrapur 441222. +91 76206 15251.",
      "/contact",
    ),
  component: ContactPage,
});

function ContactPage() {
  const site = Route.useLoaderData();
  const { settings, plans } = site;
  return (
    <SiteShell site={site}>
      <header className="border-b border-line bg-graphite px-5 py-16 sm:px-10 lg:px-14">
        <p className="text-xs font-semibold tracking-brand text-lime">CONTACT</p>
        <h1 className="mt-3 font-display text-4xl font-extrabold uppercase italic sm:text-6xl">Talk to the gym.</h1>
        <p className="mt-5 max-w-2xl text-muted">
          {settings.gymName} · {fullAddress(settings)}
        </p>
      </header>
      <section className="grid gap-10 px-5 py-14 sm:px-10 lg:grid-cols-2 lg:px-14">
        <div className="space-y-6">
          <div>
            <p className="field-label">Phone</p>
            <a href={telHref(settings.phone)} className="font-display text-2xl font-extrabold text-lime">
              {settings.phoneDisplay}
            </a>
          </div>
          <div>
            <p className="field-label">WhatsApp</p>
            <a href={joinLink(settings.whatsapp)} target="_blank" rel="noreferrer" className="font-semibold">
              Message {settings.phoneDisplay}
            </a>
          </div>
          <div>
            <p className="field-label">Hours</p>
            <p>{settings.hoursWeekday}</p>
            <p className="text-muted">{settings.hoursSunday}</p>
          </div>
          <div>
            <p className="field-label">Address</p>
            <p>
              {settings.addressLine}
              <br />
              {settings.city}, {settings.region} – {settings.postalCode}
            </p>
            <a href={settings.mapsUrl} target="_blank" rel="noreferrer" className="mt-2 inline-block text-sm font-semibold text-lime">
              Get directions
            </a>
          </div>
          <div className="min-h-64 overflow-hidden border border-line">
            <iframe
              title="Map showing IMPACT UNISEX GYM"
              src={mapsEmbed(settings.latitude, settings.longitude)}
              className="h-72 w-full"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
        <div id="enquire">
          <h2 className="font-display text-3xl font-extrabold uppercase italic">Send an enquiry</h2>
          <div className="mt-6">
            <EnquiryForm category="contact" plans={plans} whatsapp={settings.whatsapp} />
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
