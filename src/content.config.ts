import { defineCollection, reference } from "astro:content";
import { file, glob } from "astro/loaders";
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

// One Markdown file per case study, all rendered by src/pages/work/[slug].astro.
// The body holds exactly three `##` sections, Problem, Approach and Outcome,
// in that order: every case study has the same structure.
const work = defineCollection({
  loader: glob({ pattern: "*.md", base: "src/content/work" }),
  schema: ({ image }) =>
    z
      .object({
        project: reference("projects"),
        // The h1 is `title` with `titleEm` in italics after it.
        title: z.string(),
        titleEm: z.string().default(""),
        description: z.string(),
        lede: z.string(),
        role: z.string(),
        year: z.string(),
        status: z.string(),
        // Gives the status a pulsing dot: the project is running in production.
        live: z.boolean().default(false),
        license: z.string(),
        // Without one, the page shows an illustrated placeholder instead.
        screenshot: image().optional(),
        screenshotAlt: z.string().optional(),
        stats: z
          .array(z.object({ value: z.string(), label: z.string() }))
          .length(3),
      })
      .refine((d) => !d.screenshot || d.screenshotAlt, {
        message: "a screenshot needs screenshotAlt",
        path: ["screenshotAlt"],
      }),
});

export const collections = { projects, work };
