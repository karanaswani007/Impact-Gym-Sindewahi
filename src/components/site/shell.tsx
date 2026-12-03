import type { ReactNode } from "react";
import type { PublicSite } from "@/lib/gym/types";
import { Footer } from "./footer";
import { Header } from "./header";
import { WhatsAppButton } from "./whatsapp";

export function SiteShell({ site, children }: { site: PublicSite; children: ReactNode }) {
  return (
    <>
      <a href="#content" className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:bg-lime focus:px-3 focus:py-2 focus:text-ink">
        Skip to content
      </a>
      <Header site={site} />
      <main id="content">{children}</main>
      <Footer site={site} />
      <WhatsAppButton whatsapp={site.settings.whatsapp} />
    </>
  );
}
