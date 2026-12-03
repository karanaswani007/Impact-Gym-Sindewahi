import { z } from "zod";
import { ENQUIRY_STATUSES, ICON_KEYS } from "./types";

export function parseInput<T>(schema: z.ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input);
  if (!result.success) {
    throw new Error(result.error.issues[0]?.message ?? "Check the form and try again.");
  }
  return result.data;
}

const optionalText = (max: number) => z.string().trim().max(max);

export const enquirySchema = z.object({
  category: z.enum(["membership", "contact"]),
  name: z.string().trim().min(2, "Enter your name.").max(80),
  phone: z.string().trim().min(8, "Enter a mobile number.").max(20),
  email: z
    .string()
    .trim()
    .max(120)
    .refine((value) => value === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value), "Enter a valid email."),
  subject: optionalText(120),
  planInterest: optionalText(120),
  fitnessGoal: optionalText(80),
  contactMethod: z.enum(["phone", "whatsapp", "email"]),
  message: optionalText(2000),
  company: optionalText(200),
});

export type EnquiryInput = z.infer<typeof enquirySchema>;

export const settingsSchema = z.object({
  gymName: z.string().trim().min(2).max(80),
  tagline: z.string().trim().max(180),
  phone: z.string().trim().min(8).max(20),
  phoneDisplay: z.string().trim().min(8).max(32),
  whatsapp: z.string().trim().min(8).max(20),
  email: z.string().trim().max(120).default(""),
  addressLine: z.string().trim().min(4).max(160),
  locality: z.string().trim().min(2).max(80),
  city: z.string().trim().min(2).max(80),
  region: z.string().trim().min(2).max(80),
  postalCode: z.string().trim().min(4).max(12),
  country: z.string().trim().min(2).max(80),
  mapsUrl: z.string().trim().url("Enter a full maps link.").max(300),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  hoursWeekday: z.string().trim().min(2).max(120),
  hoursSunday: z.string().trim().max(120),
  ratingLabel: z.string().trim().max(40),
  reviewLabel: z.string().trim().max(40),
  heroKicker: z.string().trim().max(80),
  heroLine1: z.string().trim().max(80),
  heroLine2: z.string().trim().max(80),
  heroLine3: z.string().trim().max(80),
  heroSub: z.string().trim().max(220),
  heroImage: z.string().trim().max(1_500_000),
  aboutKicker: z.string().trim().max(80),
  aboutTitle: z.string().trim().max(80),
  aboutAccent: z.string().trim().max(40),
  aboutBody: z.string().trim().max(2000),
  aboutImage: z.string().trim().max(1_500_000),
  journeyKicker: z.string().trim().max(80),
  journeyTitle: z.string().trim().max(80),
  journeyAccent: z.string().trim().max(40),
  journeyImage: z.string().trim().max(1_500_000),
  seoTitle: z.string().trim().min(4).max(140),
  seoDescription: z.string().trim().min(10).max(320),
});

export const highlightSchema = z.object({
  id: optionalText(80),
  placement: z.enum(["hero", "why"]),
  icon: z.enum(ICON_KEYS),
  title: z.string().trim().min(2).max(60),
  subtitle: optionalText(80),
  sortOrder: z.number().int().min(0).max(999),
  published: z.boolean(),
});

export const blockSchema = z.object({
  id: optionalText(80),
  pageSlug: z.string().trim().min(2).max(40),
  title: z.string().trim().min(2).max(120),
  body: z.string().trim().min(2).max(4000),
  sortOrder: z.number().int().min(0).max(999),
  published: z.boolean(),
});

export const programSchema = z.object({
  id: optionalText(80),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use a lowercase slug, like strength-training."),
  name: z.string().trim().min(2).max(80),
  summary: optionalText(240),
  description: optionalText(4000),
  audience: optionalText(240),
  benefits: optionalText(2000),
  duration: optionalText(80),
  price: optionalText(80),
  image: optionalText(1_500_000),
  published: z.boolean(),
  sortOrder: z.number().int().min(0).max(999),
});

export const planSchema = z.object({
  id: optionalText(80),
  name: z.string().trim().min(2).max(80),
  durationLabel: optionalText(80),
  price: optionalText(80),
  discount: optionalText(80),
  description: optionalText(2000),
  benefits: optionalText(2000),
  featured: z.boolean(),
  published: z.boolean(),
  sortOrder: z.number().int().min(0).max(999),
});

export const gallerySchema = z.object({
  id: optionalText(80),
  src: z.string().trim().min(4).max(1_500_000),
  alt: z.string().trim().min(2).max(160),
  category: z.string().trim().min(2).max(40),
  sortOrder: z.number().int().min(0).max(999),
  published: z.boolean(),
});

export const testimonialSchema = z.object({
  id: optionalText(80),
  name: z.string().trim().min(2).max(80),
  quote: z.string().trim().min(8).max(800),
  rating: z.number().int().min(1).max(5).nullable(),
  approved: z.boolean(),
  sortOrder: z.number().int().min(0).max(999),
});

export const socialSchema = z.object({
  id: optionalText(80),
  platform: z.string().trim().min(2).max(40),
  url: z.string().trim().url("Enter a full https link.").max(300),
  sortOrder: z.number().int().min(0).max(999),
  published: z.boolean(),
});

export const enquiryUpdateSchema = z.object({
  id: z.string().trim().min(8).max(80),
  status: z.enum(ENQUIRY_STATUSES),
  notes: z.string().trim().max(4000),
});

export const idSchema = z.object({
  id: z.string().trim().min(1).max(80),
});

export function assertImageSrc(src: string) {
  if (!src) return;
  if (src.startsWith("/images/") && src.length < 240 && !src.includes("..")) return;
  if (/^https:\/\/\S+$/i.test(src) && src.length < 500) return;
  if (/^data:image\/(jpeg|jpg|png|webp);base64,[a-z0-9+/=\s]+$/i.test(src) && src.length < 1_500_000) {
    return;
  }
  throw new Error("Use a photo already on the site, an https link, or an upload under about 1 MB.");
}

export function normalizeMobile(input: string) {
  const digits = input.replace(/\D/g, "");
  if (digits.length === 10) return digits;
  if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) return digits.slice(1);
  return null;
}
