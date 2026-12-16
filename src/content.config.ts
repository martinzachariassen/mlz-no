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
    // Has a page under /work/, and a card in the carousel on the home page.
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
        // Instead of a screenshot or a session: the animated mlz. lockup
        // (src/components/BannerDemo.astro) in the window frame.
        demo: z.enum(["banner"]).optional(),
        // Instead of a screenshot: an assistant session or a terminal run,
        // played once in the same window frame. What was asked or typed, the
        // tool calls or steps (one line each, `out` under it) and the result.
        // Flat fields, because Biome formats the frontmatter as Markdown and
        // flattens nested YAML.
        sessionPrompt: z.string().optional(),
        session: z
          .array(
            z.object({
              tool: z.string(),
              args: z.string().optional(),
              out: z.string(),
              time: z.string(),
            }),
          )
          .min(1)
          .max(6)
          .optional(),
        sessionDone: z.string().optional(),
        stats: z
          .array(z.object({ value: z.string(), label: z.string() }))
          .length(3),
        // The case study's card in the carousel on the home page: a line or
        // two to make you curious, then Problem, Approach and Outcome in one
        // line each.
        cardText: z.string(),
        cardProblem: z.string(),
        cardApproach: z.string(),
        cardOutcome: z.string(),
        // The picture on the card, with a dark-theme version if there is one.
        // Without one, the card shows the cardDemo, else the session, else
        // the three stats.
        cardImage: image().optional(),
        cardImageDark: image().optional(),
        cardImageAlt: z.string().optional(),
        // Instead of a picture, a piece of the project itself, built in HTML
        // and played each time the card comes round. `ip`: ip.mlz.no finding
        // an address (src/components/IpDemo.astro). `banner`: the animated
        // mlz. lockup (src/components/BannerDemo.astro).
        cardDemo: z.enum(["ip", "banner"]).optional(),
        // A line of code under the picture or stats, with a short note after
        // it in the accent colour.
        cardSnippet: z.string().optional(),
        cardSnippetNote: z.string().optional(),
      })
      .refine((d) => !d.screenshot || d.screenshotAlt, {
        message: "a screenshot needs screenshotAlt",
        path: ["screenshotAlt"],
      })
      .refine((d) => !(d.demo && (d.screenshot || d.session)), {
        message:
          "a case study has a screenshot, a session or a demo, not more than one",
        path: ["demo"],
      })
      .refine((d) => !d.cardImage || d.cardImageAlt, {
        message: "a cardImage needs cardImageAlt",
        path: ["cardImageAlt"],
      })
      .refine((d) => !(d.cardImage && d.cardDemo), {
        message: "a card has a cardImage or a cardDemo, not both",
        path: ["cardDemo"],
      })
      .refine((d) => !d.cardImageDark || d.cardImage, {
        message: "a cardImageDark needs a cardImage",
        path: ["cardImageDark"],
      })
      .refine((d) => !d.cardSnippetNote || d.cardSnippet, {
        message: "a cardSnippetNote needs a cardSnippet",
        path: ["cardSnippetNote"],
      })
      .refine(
        (d) =>
          [d.sessionPrompt, d.session, d.sessionDone].every(
            (f) => f === undefined,
          ) ||
          [d.sessionPrompt, d.session, d.sessionDone].every(
            (f) => f !== undefined,
          ),
        {
          message: "sessionPrompt, session and sessionDone go together",
          path: ["session"],
        },
      )
      .refine((d) => !(d.screenshot && d.session), {
        message: "a case study has a screenshot or a session, not both",
        path: ["session"],
      }),
});

// One Markdown file per month, named YYYY-MM.md. The newest is /now, the
// others are the archive at /now/YYYY-MM. The body is one `##` section per
// row, the heading being its label (Building, Work, Reading, ...).
const now = defineCollection({
  loader: glob({ pattern: "*.md", base: "src/content/now" }),
  schema: ({ image }) =>
    z.object({
      updated: z.coerce.date(),
      // The Now card on the home page, which shows the newest month's: the
      // first entry is the project in the spotlight, with where it stands,
      // and the other two are lines under it. A flat list, because Biome
      // formats the frontmatter as Markdown and flattens nested YAML.
      card: z.tuple([
        z
          .object({
            label: z.string(),
            name: z.string(),
            text: z.string(),
            icon: image(),
            stages: z.array(z.string()).min(2).max(4),
            stage: z.string(),
          })
          .refine((s) => s.stages.includes(s.stage), {
            message: "stage must be one of stages",
            path: ["stage"],
          }),
        z.object({ label: z.string(), text: z.string() }),
        z.object({ label: z.string(), text: z.string() }),
      ]),
    }),
});

export const collections = { projects, work, now };
