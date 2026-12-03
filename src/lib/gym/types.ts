export const ENQUIRY_STATUSES = [
  "NEW",
  "CONTACTED",
  "FOLLOW_UP",
  "CONVERTED",
  "CLOSED",
] as const;

export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number];

export const ICON_KEYS = [
  "dumbbell",
  "shield",
  "star",
  "heart",
  "users",
  "activity",
  "venus",
] as const;

export type IconKey = (typeof ICON_KEYS)[number];

export type Settings = {
  gymName: string;
  tagline: string;
  phone: string;
  phoneDisplay: string;
  whatsapp: string;
  email: string;
  addressLine: string;
  locality: string;
  city: string;
  region: string;
  postalCode: string;
  country: string;
  mapsUrl: string;
  latitude: number;
  longitude: number;
  hoursWeekday: string;
  hoursSunday: string;
  ratingLabel: string;
  reviewLabel: string;
  heroKicker: string;
  heroLine1: string;
  heroLine2: string;
  heroLine3: string;
  heroSub: string;
  heroImage: string;
  aboutKicker: string;
  aboutTitle: string;
  aboutAccent: string;
  aboutBody: string;
  aboutImage: string;
  journeyKicker: string;
  journeyTitle: string;
  journeyAccent: string;
  journeyImage: string;
  seoTitle: string;
  seoDescription: string;
};

export type Highlight = {
  id: string;
  placement: "hero" | "why";
  icon: string;
  title: string;
  subtitle: string;
  sortOrder: number;
  published: boolean;
};

export type PageBlock = {
  id: string;
  pageSlug: string;
  title: string;
  body: string;
  sortOrder: number;
  published: boolean;
};

export type Program = {
  id: string;
  slug: string;
  name: string;
  summary: string;
  description: string;
  audience: string;
  benefits: string;
  duration: string;
  price: string;
  image: string;
  published: boolean;
  sortOrder: number;
};

export type Plan = {
  id: string;
  name: string;
  durationLabel: string;
  price: string;
  discount: string;
  description: string;
  benefits: string;
  featured: boolean;
  published: boolean;
  sortOrder: number;
};

export type GalleryImage = {
  id: string;
  src: string;
  alt: string;
  category: string;
  sortOrder: number;
  published: boolean;
};

export type Testimonial = {
  id: string;
  name: string;
  quote: string;
  rating: number | null;
  approved: boolean;
  sortOrder: number;
};

export type SocialLink = {
  id: string;
  platform: string;
  url: string;
  sortOrder: number;
  published: boolean;
};

export type Enquiry = {
  id: string;
  code: string;
  category: "membership" | "contact";
  name: string;
  phone: string;
  email: string;
  subject: string;
  planInterest: string;
  fitnessGoal: string;
  contactMethod: string;
  message: string;
  status: EnquiryStatus;
  notes: string;
  createdAt: string;
};

export type PublicSite = {
  origin: string;
  settings: Settings;
  highlights: Highlight[];
  blocks: PageBlock[];
  programs: Program[];
  plans: Plan[];
  gallery: GalleryImage[];
  testimonials: Testimonial[];
  socials: SocialLink[];
};

export const JOIN_MESSAGE =
  "Hello IMPACT UNISEX GYM, I am interested in joining your gym. Please share the available membership plans and details.";
