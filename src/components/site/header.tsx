import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ChevronDown, MapPin, Menu, Phone, X } from "lucide-react";
import type { PublicSite } from "@/lib/gym/types";
import { telHref } from "@/lib/gym/format";
import { Logo } from "./logo";

const LINKS = [
  { to: "/", label: "Home", exact: true },
  { to: "/about", label: "About Us", exact: false },
  { to: "/membership", label: "Membership", exact: false },
  { to: "/gallery", label: "Gallery", exact: false },
  { to: "/contact", label: "Contact", exact: false },
  { to: "/attendance", label: "Member Check-in", exact: false },
] as const;

export function Header({ site }: { site: PublicSite }) {
  const [open, setOpen] = useState(false);
  const { settings, programs } = site;

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-ink">
      <div className="flex items-center gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Logo />
        <nav className="ml-6 hidden items-center gap-6 lg:flex" aria-label="Primary">
          <NavItem to="/" exact>
            Home
          </NavItem>
          <NavItem to="/about">About Us</NavItem>
          <div className="group relative">
            <Link to="/programs" className="nav-link inline-flex items-center gap-1 text-sm font-medium" activeProps={{ className: "is-active" }}>
              Programs
              <ChevronDown className="size-3.5 opacity-70" aria-hidden="true" />
            </Link>
            <div className="invisible absolute top-full left-0 z-20 min-w-56 pt-3 opacity-0 transition group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
              <div className="border border-line bg-graphite p-2 shadow-xl">
                {programs.length === 0 ? (
                  <Link to="/programs" className="block px-3 py-2 text-sm text-muted hover:text-lime">
                    Programs are confirmed with the gym
                  </Link>
                ) : (
                  programs.map((program) => (
                    <Link
                      key={program.id}
                      to="/programs/$slug"
                      params={{ slug: program.slug }}
                      className="block px-3 py-2 text-sm hover:bg-panel hover:text-lime"
                    >
                      {program.name}
                    </Link>
                  ))
                )}
                <Link to="/programs" className="block border-t border-line px-3 py-2 text-xs font-semibold tracking-wide text-lime uppercase">
                  All programs
                </Link>
              </div>
            </div>
          </div>
          {LINKS.slice(2).map((link) => (
            <NavItem key={link.to} to={link.to}>
              {link.label}
            </NavItem>
          ))}
        </nav>
        <div className="ml-auto hidden items-center gap-4 xl:flex">
          <p className="flex items-center gap-2 text-sm text-fg">
            <MapPin className="size-4 text-lime" aria-hidden="true" />
            <span>{settings.locality}</span>
          </p>
          <span className="h-5 w-px bg-line" aria-hidden="true" />
          <a href={telHref(settings.phone)} className="flex items-center gap-2 text-sm font-semibold">
            <Phone className="size-4 text-lime" aria-hidden="true" />
            {settings.phoneDisplay}
          </a>
        </div>
        <Link to="/membership" className="pill pill-solid ml-auto hidden sm:inline-flex lg:ml-4">
          Join the Gym
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
        <button
          type="button"
          className="ml-auto grid size-11 place-items-center border border-line text-fg sm:ml-0 lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
          <span className="sr-only">Menu</span>
        </button>
      </div>
      <AnimatePresence>
        {open ? (
          <motion.div
            id="mobile-nav"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-line bg-ink lg:hidden"
          >
            <nav className="flex flex-col gap-1 px-4 py-4" aria-label="Mobile">
              {[
                { to: "/", label: "Home" },
                { to: "/about", label: "About Us" },
                { to: "/programs", label: "Programs" },
                { to: "/membership", label: "Membership" },
                { to: "/gallery", label: "Gallery" },
                { to: "/contact", label: "Contact" },
                { to: "/attendance", label: "Member Check-in" },
              ].map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className="px-2 py-3 text-lg font-medium"
                  onClick={() => setOpen(false)}
                >
                  {link.label}
                </Link>
              ))}
              <a href={telHref(settings.phone)} className="px-2 py-3 text-lime">
                {settings.phoneDisplay}
              </a>
              <p className="px-2 pb-2 text-sm text-muted">{settings.locality}</p>
              <Link to="/membership" className="pill pill-solid mt-2" onClick={() => setOpen(false)}>
                Join the Gym
                <ArrowRight className="size-4" />
              </Link>
            </nav>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}

function NavItem({ to, children, exact = false }: { to: string; children: string; exact?: boolean }) {
  return (
    <Link
      to={to}
      activeOptions={{ exact }}
      className="nav-link text-sm font-medium"
      activeProps={{ className: "is-active" }}
    >
      {children}
    </Link>
  );
}
