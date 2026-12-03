import { defineCollection } from "astro:content";
import { file } from "astro/loaders";
import { z } from "astro/zod";

// One entry per project, in the order /projects lists them. A missing or
// misspelt field fails the build rather than leaving a gap on the page.
const projects = defineCollection({
  loader: file("src/content/projects.yaml"),
  schema: z.object({
    name: z.string(),
    description: z.string(),
    stack: z.array(z.string()).min(1),
    category: z.enum(["tools", "infrastructure", "setup", "fun"]),
    url: z.url(),
    // Shown as a row under "Selected work" on the home page.
    featured: z.boolean().default(false),
    // Has a page under /work/. The home page shows the first as its feature.
    caseStudy: z.boolean().default(false),
  }),
});

export const collections = { projects };
