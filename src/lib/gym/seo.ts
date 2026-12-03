import type { PublicSite } from "./types";

export function pageHead(site: PublicSite | undefined, title: string, description: string, path: string) {
  return {
    meta: [
      { title },
      { name: "description", content: description },
    ],
    links: site?.origin ? [{ rel: "canonical" as const, href: `${site.origin}${path}` }] : [],
  };
}
