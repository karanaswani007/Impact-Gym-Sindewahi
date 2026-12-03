import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Area, Check, Field, ImagePick } from "@/components/admin/fields";
import { adminDeleteSocial, adminGetSettings, adminSaveSettings, adminSaveSocial } from "@/lib/gym/admin-api";
import type { Settings, SocialLink } from "@/lib/gym/types";

export const Route = createFileRoute("/admin/settings")({
  component: SettingsAdmin,
});

function SettingsAdmin() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [socials, setSocials] = useState<SocialLink[]>([]);
  const [social, setSocial] = useState({ id: "", platform: "", url: "", sortOrder: 0, published: true });
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  async function load() {
    const data = await adminGetSettings();
    setSettings(data.settings);
    setSocials(data.socials);
  }
  useEffect(() => {
    load().catch((caught) => setError(caught instanceof Error ? caught.message : "Could not load settings."));
  }, []);

  if (!settings && !error) return <p className="text-sm text-muted">Loading settings…</p>;
  if (!settings) return <p className="text-danger">{error}</p>;

  function set<K extends keyof Settings>(key: K, value: Settings[K]) {
    setSettings((current) => (current ? { ...current, [key]: value } : current));
    setSaved(false);
  }

  return (
    <div className="max-w-3xl">
      <h1 className="font-display text-3xl font-extrabold uppercase italic">Settings</h1>
      <p className="mt-2 text-sm text-muted">Business details, homepage lines, hours and search text. Changes show on the public site immediately.</p>
      <form
        className="mt-6 grid gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          setError("");
          void adminSaveSettings({
            data: {
              ...settings,
              latitude: Number(settings.latitude),
              longitude: Number(settings.longitude),
            },
          })
            .then(() => setSaved(true))
            .catch((caught) => setError(caught instanceof Error ? caught.message : "Could not save."));
        }}
      >
        <Field label="Gym name" value={settings.gymName} onChange={(value) => set("gymName", value)} />
        <Field label="Tagline" value={settings.tagline} onChange={(value) => set("tagline", value)} />
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Phone for calls" value={settings.phone} onChange={(value) => set("phone", value)} />
          <Field label="Phone as shown" value={settings.phoneDisplay} onChange={(value) => set("phoneDisplay", value)} />
        </div>
        <Field label="WhatsApp number, digits with country code" value={settings.whatsapp} onChange={(value) => set("whatsapp", value)} />
        <Field label="Public email" value={settings.email} onChange={(value) => set("email", value)} />
        <Field label="Street" value={settings.addressLine} onChange={(value) => set("addressLine", value)} />
        <Field label="Header location" value={settings.locality} onChange={(value) => set("locality", value)} />
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="City" value={settings.city} onChange={(value) => set("city", value)} />
          <Field label="State" value={settings.region} onChange={(value) => set("region", value)} />
          <Field label="PIN" value={settings.postalCode} onChange={(value) => set("postalCode", value)} />
        </div>
        <Field label="Maps link" value={settings.mapsUrl} onChange={(value) => set("mapsUrl", value)} />
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Latitude" value={String(settings.latitude)} onChange={(value) => set("latitude", Number(value))} />
          <Field label="Longitude" value={String(settings.longitude)} onChange={(value) => set("longitude", Number(value))} />
        </div>
        <Field label="Weekday hours" value={settings.hoursWeekday} onChange={(value) => set("hoursWeekday", value)} />
        <Field label="Sunday" value={settings.hoursSunday} onChange={(value) => set("hoursSunday", value)} />
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Rating label" value={settings.ratingLabel} onChange={(value) => set("ratingLabel", value)} />
          <Field label="Review label" value={settings.reviewLabel} onChange={(value) => set("reviewLabel", value)} />
        </div>
        <Field label="Hero kicker" value={settings.heroKicker} onChange={(value) => set("heroKicker", value)} />
        <Field label="Headline line 1" value={settings.heroLine1} onChange={(value) => set("heroLine1", value)} />
        <Field label="Headline line 2, lime" value={settings.heroLine2} onChange={(value) => set("heroLine2", value)} />
        <Field label="Headline line 3" value={settings.heroLine3} onChange={(value) => set("heroLine3", value)} />
        <Area label="Hero support line" value={settings.heroSub} onChange={(value) => set("heroSub", value)} />
        <Field label="Hero photo" value={settings.heroImage.startsWith("data:") ? "Uploaded photo" : settings.heroImage} onChange={(value) => set("heroImage", value)} />
        <ImagePick onPick={(src) => set("heroImage", src)} />
        <Field label="About kicker" value={settings.aboutKicker} onChange={(value) => set("aboutKicker", value)} />
        <Field label="About title" value={settings.aboutTitle} onChange={(value) => set("aboutTitle", value)} />
        <Field label="About accent word" value={settings.aboutAccent} onChange={(value) => set("aboutAccent", value)} />
        <Area label="About paragraph" value={settings.aboutBody} onChange={(value) => set("aboutBody", value)} />
        <Field label="About photo" value={settings.aboutImage.startsWith("data:") ? "Uploaded photo" : settings.aboutImage} onChange={(value) => set("aboutImage", value)} />
        <Field label="Journey kicker" value={settings.journeyKicker} onChange={(value) => set("journeyKicker", value)} />
        <Field label="Journey title" value={settings.journeyTitle} onChange={(value) => set("journeyTitle", value)} />
        <Field label="Journey accent" value={settings.journeyAccent} onChange={(value) => set("journeyAccent", value)} />
        <Field label="Journey photo" value={settings.journeyImage} onChange={(value) => set("journeyImage", value)} />
        <Field label="Search title" value={settings.seoTitle} onChange={(value) => set("seoTitle", value)} />
        <Area label="Search description" value={settings.seoDescription} onChange={(value) => set("seoDescription", value)} />
        {error ? <p className="text-sm text-danger">{error}</p> : null}
        {saved ? <p className="text-sm text-lime">Saved. The public site is using this now.</p> : null}
        <button className="pill pill-solid" type="submit">Save settings</button>
      </form>
      <section className="mt-12 border-t border-line pt-8">
        <h2 className="font-display text-2xl font-extrabold uppercase italic">Social links</h2>
        <ul className="mt-4 divide-y divide-line border border-line">
          {socials.length === 0 ? <li className="px-3 py-3 text-sm text-muted">None yet. Add a real profile before it shows in the footer.</li> : null}
          {socials.map((item) => (
            <li key={item.id} className="flex items-center justify-between gap-3 px-3 py-3 text-sm">
              <span>{item.platform} · {item.published ? "Visible" : "Hidden"}</span>
              <button type="button" className="text-xs text-danger" onClick={() => void adminDeleteSocial({ data: { id: item.id } }).then(load)}>
                Delete
              </button>
            </li>
          ))}
        </ul>
        <form
          className="mt-4 grid gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            void adminSaveSocial({ data: social })
              .then(() => {
                setSocial({ id: "", platform: "", url: "", sortOrder: socials.length + 1, published: true });
                return load();
              })
              .catch((caught) => setError(caught instanceof Error ? caught.message : "Could not save the link."));
          }}
        >
          <Field label="Platform" value={social.platform} onChange={(platform) => setSocial({ ...social, platform })} />
          <Field label="URL" value={social.url} onChange={(url) => setSocial({ ...social, url })} />
          <Check label="Show in the footer" checked={social.published} onChange={(published) => setSocial({ ...social, published })} />
          <button className="pill pill-ghost" type="submit">Add link</button>
        </form>
      </section>
    </div>
  );
}
