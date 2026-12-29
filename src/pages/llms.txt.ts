import type { APIRoute } from "astro";
import { type Page, pages, site } from "../lib/pages";
import { projects as allProjects } from "../lib/projects";

// Built to dist/llms.txt, in the llmstxt.org format.
export const GET: APIRoute = async () => {
  const projects = await allProjects();
  const all = await pages();
  const work = all.filter((p) => p.path.startsWith("/work/"));
  const main = all.filter(
    (p) => !p.path.startsWith("/work/") && !p.path.startsWith("/now/"),
  );
  const link = ({ path, title, description }: Page) =>
    `- [${title}](${site}${path}): ${description}`;

  const body = `# mlz.no

> Personal homepage of Martin Zachariassen, backend developer and architect at Storebrand in Oslo: his open-source projects, how they were built, and what he is doing now. The site also hosts its brand files: the colours, fonts, logo and rules it is built with.

## Pages

${main.map(link).join("\n")}

## Case studies

${work.map(link).join("\n")}

## Projects

${projects.map(({ data }) => `- [${data.name}](${data.url}): ${data.description}`).join("\n")}

## Brand

- [Brand guide](${site}/brand/BRAND.md): colour roles, typography, shape, motion, logo usage, and how to use the files
- [Manifest](${site}/brand/brand.json): version, every file URL, hex colours per theme
- [Design tokens](${site}/brand/tokens.json): source of truth, W3C Design Tokens format (OKLCH + hex)
- [CSS variables](${site}/brand/tokens.css): @font-face rules and light/dark variables
- [Tailwind v4 preset](${site}/brand/tailwind.css): vendor with curl, then @import
- [Logo](${site}/brand/logo/crown-lockup-horizontal-light.svg): also the dark lockup, the icons and marks (crown-*.svg) and PNGs under /brand/logo/png/

When using these files, follow the brand guide; don't invent colours, fonts or logo variants.
`;

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
