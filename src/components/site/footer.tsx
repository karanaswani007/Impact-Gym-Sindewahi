import { Link } from "@tanstack/react-router";
import { Clock, MapPin, Star } from "lucide-react";
import type { PublicSite } from "@/lib/gym/types";
import { fullAddress } from "@/lib/gym/format";

const LINKS = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About" },
  { to: "/programs", label: "Programs" },
  { to: "/membership", label: "Membership" },
  { to: "/gallery", label: "Gallery" },
  { to: "/contact", label: "Contact" },
  { to: "/attendance", label: "Member Check-in" },
] as const;

export function Footer({ site }: { site: PublicSite }) {
  const { settings, socials } = site;
  const address = fullAddress(settings);

  return (
    <footer className="border-t border-line bg-ink">
      <nav className="flex flex-wrap gap-x-5 gap-y-2 px-5 py-4 text-xs font-semibold tracking-wide text-muted uppercase sm:px-8" aria-label="Footer">
        {LINKS.map((link) => (
          <Link key={link.to} to={link.to} className="hover:text-lime">
            {link.label}
          </Link>
        ))}
        <Link to="/login" search={{ next: "/admin" }} className="hover:text-lime">
          Owner
        </Link>
      </nav>
      <div className="grid gap-5 border-t border-line px-5 py-5 sm:px-8 lg:grid-cols-[1.4fr_1fr_auto_auto] lg:items-center">
        <p className="flex gap-3 text-sm leading-snug">
          <MapPin className="mt-0.5 size-4 shrink-0 text-lime" aria-hidden="true" />
          <span>
            {address}
            <span className="block text-muted">{settings.country}</span>
          </span>
        </p>
        <p className="flex gap-3 text-sm leading-snug">
          <Clock className="mt-0.5 size-4 shrink-0 text-lime" aria-hidden="true" />
          <span>
            {settings.hoursWeekday}
            <span className="block text-muted">{settings.hoursSunday}</span>
          </span>
        </p>
        <p className="flex items-center gap-2 text-sm">
          <Star className="size-4 fill-lime text-lime" aria-hidden="true" />
          <span>
            <span className="font-semibold">{settings.ratingLabel}</span>{" "}
            <span className="text-muted">{settings.reviewLabel}</span>
          </span>
        </p>
        {socials.length > 0 ? (
          <ul className="flex gap-2">
            {socials.map((social) => (
              <li key={social.id}>
                <a
                  href={social.url}
                  target="_blank"
                  rel="noreferrer"
                  className="grid size-10 place-items-center rounded-full border border-line text-xs font-bold uppercase hover:border-lime hover:text-lime"
                >
                  {social.platform.slice(0, 2)}
                  <span className="sr-only">{social.platform}</span>
                </a>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </footer>
  );
}
