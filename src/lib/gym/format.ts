import { JOIN_MESSAGE } from "./types";

export function waLink(whatsappDigits: string, message: string) {
  const digits = whatsappDigits.replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function telHref(phone: string) {
  const compact = phone.replace(/[^\d+]/g, "");
  return `tel:${compact}`;
}

export function joinLink(whatsappDigits: string) {
  return waLink(whatsappDigits, JOIN_MESSAGE);
}

export function followUpLink(whatsappDigits: string, name: string, code: string) {
  return waLink(
    whatsappDigits,
    `Hello ${name}, this is IMPACT UNISEX GYM regarding your enquiry ${code}.`,
  );
}

export function mapsEmbed(lat: number, lng: number) {
  return `https://maps.google.com/maps?q=${encodeURIComponent(`${lat},${lng}`)}&z=16&output=embed`;
}

export function fullAddress(parts: {
  addressLine: string;
  city: string;
  region: string;
  postalCode: string;
}) {
  return `${parts.addressLine}, ${parts.city}, ${parts.region} – ${parts.postalCode}`;
}

export function linesOf(value: string) {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
}

export function newId() {
  return crypto.randomUUID();
}
