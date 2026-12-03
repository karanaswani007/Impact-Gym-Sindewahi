import { createFileRoute } from "@tanstack/react-router";
import { getSql } from "@/lib/db";
import { getRequestUrl } from "@tanstack/react-start/server";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const origin = getRequestUrl().origin;
        const sql = await getSql();
        const programs = await sql<{ slug: string }>`select slug from programs where published = true`;
        const paths = ["/", "/about", "/programs", "/membership", "/gallery", "/contact", ...programs.map((row) => `/programs/${row.slug}`)];
        const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((path) => `<url><loc>${origin}${path}</loc></url>`).join("\n")}
</urlset>`;
        return new Response(body, {
          headers: { "Content-Type": "application/xml; charset=utf-8" },
        });
      },
    },
  },
});
