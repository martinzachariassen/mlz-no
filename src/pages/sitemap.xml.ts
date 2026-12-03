import type { APIRoute } from "astro";
import { pages, site } from "../lib/pages";

// Built to dist/sitemap.xml, the file robots.txt points at.
export const GET: APIRoute = async () => {
  const urls = (await pages()).map(({ path, lastmod }) =>
    [
      "  <url>",
      `    <loc>${site}${path}</loc>`,
      ...(lastmod
        ? [`    <lastmod>${lastmod.toISOString().slice(0, 10)}</lastmod>`]
        : []),
      "  </url>",
    ].join("\n"),
  );

  const body = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,
    "</urlset>",
    "",
  ].join("\n");

  return new Response(body, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
};
