import { createServerFn } from "@tanstack/react-start";
import { getSql } from "@/lib/db";
import type {
  GalleryImage,
  Highlight,
  PageBlock,
  Plan,
  Program,
  PublicSite,
  Settings,
  SocialLink,
  Testimonial,
} from "./types";
import { enquirySchema, normalizeMobile, parseInput } from "./validators";

const hits = new Map<string, number[]>();

function allow(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((stamp) => now - stamp < windowMs);
  if (recent.length >= limit) return false;
  recent.push(now);
  hits.set(key, recent);
  return true;
}

async function originOf() {
  try {
    const { getRequestUrl } = await import("@tanstack/react-start/server");
    return getRequestUrl().origin;
  } catch {
    return "";
  }
}

export function num(value: unknown) {
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function bool(value: unknown) {
  return value === true || value === "t" || value === "true";
}

export function mapSettings(row: Record<string, unknown>): Settings {
  return {
    gymName: String(row.gymName ?? ""),
    tagline: String(row.tagline ?? ""),
    phone: String(row.phone ?? ""),
    phoneDisplay: String(row.phoneDisplay ?? ""),
    whatsapp: String(row.whatsapp ?? ""),
    email: String(row.email ?? ""),
    addressLine: String(row.addressLine ?? ""),
    locality: String(row.locality ?? ""),
    city: String(row.city ?? ""),
    region: String(row.region ?? ""),
    postalCode: String(row.postalCode ?? ""),
    country: String(row.country ?? ""),
    mapsUrl: String(row.mapsUrl ?? ""),
    latitude: num(row.latitude),
    longitude: num(row.longitude),
    hoursWeekday: String(row.hoursWeekday ?? ""),
    hoursSunday: String(row.hoursSunday ?? ""),
    ratingLabel: String(row.ratingLabel ?? ""),
    reviewLabel: String(row.reviewLabel ?? ""),
    heroKicker: String(row.heroKicker ?? ""),
    heroLine1: String(row.heroLine1 ?? ""),
    heroLine2: String(row.heroLine2 ?? ""),
    heroLine3: String(row.heroLine3 ?? ""),
    heroSub: String(row.heroSub ?? ""),
    heroImage: String(row.heroImage ?? ""),
    aboutKicker: String(row.aboutKicker ?? ""),
    aboutTitle: String(row.aboutTitle ?? ""),
    aboutAccent: String(row.aboutAccent ?? ""),
    aboutBody: String(row.aboutBody ?? ""),
    aboutImage: String(row.aboutImage ?? ""),
    journeyKicker: String(row.journeyKicker ?? ""),
    journeyTitle: String(row.journeyTitle ?? ""),
    journeyAccent: String(row.journeyAccent ?? ""),
    journeyImage: String(row.journeyImage ?? ""),
    seoTitle: String(row.seoTitle ?? ""),
    seoDescription: String(row.seoDescription ?? ""),
  };
}

export const SETTINGS_SQL = `
  select
    gym_name as "gymName",
    tagline,
    phone,
    phone_display as "phoneDisplay",
    whatsapp,
    email,
    address_line as "addressLine",
    locality,
    city,
    region,
    postal_code as "postalCode",
    country,
    maps_url as "mapsUrl",
    latitude,
    longitude,
    hours_weekday as "hoursWeekday",
    hours_sunday as "hoursSunday",
    rating_label as "ratingLabel",
    review_label as "reviewLabel",
    hero_kicker as "heroKicker",
    hero_line1 as "heroLine1",
    hero_line2 as "heroLine2",
    hero_line3 as "heroLine3",
    hero_sub as "heroSub",
    hero_image as "heroImage",
    about_kicker as "aboutKicker",
    about_title as "aboutTitle",
    about_accent as "aboutAccent",
    about_body as "aboutBody",
    about_image as "aboutImage",
    journey_kicker as "journeyKicker",
    journey_title as "journeyTitle",
    journey_accent as "journeyAccent",
    journey_image as "journeyImage",
    seo_title as "seoTitle",
    seo_description as "seoDescription"
  from site_settings
  where id = 1
`;

export const getPublicSite = createServerFn({ method: "GET" }).handler(async (): Promise<PublicSite> => {
  const sql = await getSql();
  const settingsRows = await sql.query<Record<string, unknown>>(SETTINGS_SQL);
  const settings = mapSettings(settingsRows[0] ?? {});
  const highlights = await sql<Highlight>`
    select id, placement, icon, title, subtitle, sort_order as "sortOrder", published
    from highlights
    where published = true
    order by sort_order, title
  `;
  const blocks = await sql<PageBlock>`
    select id, page_slug as "pageSlug", title, body, sort_order as "sortOrder", published
    from page_blocks
    where published = true
    order by sort_order, title
  `;
  const programs = await sql<Program>`
    select id, slug, name, summary, description, audience, benefits, duration, price, image,
           published, sort_order as "sortOrder"
    from programs
    where published = true
    order by sort_order, name
  `;
  const plans = await sql<Plan>`
    select id, name, duration_label as "durationLabel", price, discount, description, benefits,
           featured, published, sort_order as "sortOrder"
    from membership_plans
    where published = true
    order by sort_order, name
  `;
  const gallery = await sql<GalleryImage>`
    select id, src, alt, category, sort_order as "sortOrder", published
    from gallery_images
    where published = true
    order by sort_order, alt
  `;
  const testimonials = await sql<Testimonial>`
    select id, name, quote, rating, approved, sort_order as "sortOrder"
    from testimonials
    where approved = true
    order by sort_order, name
  `;
  const socials = await sql<SocialLink>`
    select id, platform, url, sort_order as "sortOrder", published
    from social_links
    where published = true
    order by sort_order, platform
  `;
  return {
    origin: await originOf(),
    settings,
    highlights: highlights.map((row) => ({ ...row, published: bool(row.published), sortOrder: num(row.sortOrder) })),
    blocks: blocks.map((row) => ({ ...row, published: bool(row.published), sortOrder: num(row.sortOrder) })),
    programs: programs.map((row) => ({ ...row, published: bool(row.published), sortOrder: num(row.sortOrder) })),
    plans: plans.map((row) => ({
      ...row,
      featured: bool(row.featured),
      published: bool(row.published),
      sortOrder: num(row.sortOrder),
    })),
    gallery: gallery.map((row) => ({ ...row, published: bool(row.published), sortOrder: num(row.sortOrder) })),
    testimonials: testimonials.map((row) => ({
      ...row,
      approved: bool(row.approved),
      rating: row.rating == null ? null : num(row.rating),
      sortOrder: num(row.sortOrder),
    })),
    socials: socials.map((row) => ({ ...row, published: bool(row.published), sortOrder: num(row.sortOrder) })),
  };
});

export const ownerExists = createServerFn({ method: "GET" }).handler(async () => {
  const sql = await getSql();
  const rows = await sql<{ exists: boolean }>`
    select exists (select 1 from admin_profiles)
      or exists (select 1 from gym_admin_authority where id = 1) as "exists"
  `;
  return { exists: rows[0]?.exists === true };
});

export const submitEnquiry = createServerFn({ method: "POST" })
  .validator((input: unknown) => parseInput(enquirySchema, input))
  .handler(async ({ data }) => {
    if (data.company.trim()) {
      return { ok: true as const, code: "IMP-RECEIVED" };
    }
    if (data.category === "contact" && data.message.trim().length < 8) {
      throw new Error("Add a short message so the gym knows how to help.");
    }
    if (data.contactMethod === "email" && !data.email) {
      throw new Error("Add an email, or choose phone or WhatsApp.");
    }
    const phone = normalizeMobile(data.phone);
    if (!phone) throw new Error("Enter a 10-digit Indian mobile number.");

    let ip = "unknown";
    try {
      const { getRequestIP } = await import("@tanstack/react-start/server");
      ip = getRequestIP() || "unknown";
    } catch {
      ip = "unknown";
    }
    if (!allow(`ip:${ip}`, 5, 10 * 60 * 1000)) {
      throw new Error("Please wait a few minutes before sending another enquiry.");
    }

    const sql = await getSql();
    const recent = await sql<{ n: number }>`
      select count(*)::int as n from enquiries
      where phone = ${phone} and created_at > now() - interval '1 hour'
    `;
    if (num(recent[0]?.n) >= 3) {
      throw new Error("We already have a recent enquiry from this number.");
    }

    const id = crypto.randomUUID();
    const code = `IMP-${crypto.randomUUID().slice(0, 6).toUpperCase()}`;
    await sql`
      insert into enquiries (
        id, code, category, name, phone, email, subject, plan_interest, fitness_goal,
        contact_method, message, status, notes
      ) values (
        ${id},
        ${code},
        ${data.category},
        ${data.name},
        ${phone},
        ${data.email},
        ${data.subject},
        ${data.planInterest},
        ${data.fitnessGoal},
        ${data.contactMethod},
        ${data.message},
        'NEW',
        ''
      )
    `;
    return { ok: true as const, code };
  });
