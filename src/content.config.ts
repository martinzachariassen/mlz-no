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
    // The repository, when `url` is the live site rather than the source.
    source: z.url().optional(),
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
        // Without one, the page has no screenshot.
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

// One Markdown file per month, named YYYY-MM.md. The newest is /now, the
// others are the archive at /now/YYYY-MM. The body is one `##` section per
// row, the heading being its label (Building, Work, Reading, ...).
const now = defineCollection({
  loader: glob({ pattern: "*.md", base: "src/content/now" }),
  schema: z.object({
    updated: z.coerce.date(),
    // The Now card on the home page, which shows the newest month's.
    card: z
      .array(
        z.object({
          label: z.string(),
          text: z.string(),
          active: z.boolean().default(false),
        }),
      )
      .length(3),
  }),
});

export const collections = { projects, work, now };
