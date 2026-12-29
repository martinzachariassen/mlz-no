import { defineCollection, reference } from "astro:content";
import { file, glob } from "astro/loaders";
import { z } from "astro/zod";

// One entry per project, in the order /projects lists them. A missing or
// misspelt field fails the build rather than leaving a gap on the page.
const projects = defineCollection({
  loader: file("src/content/projects.yaml"),
  schema: ({ image }) =>
    z
      .object({
        name: z.string(),
        description: z.string(),
        stack: z.array(z.string()).min(1),
        // The group on /projects. `in-use` is the ones with a case study.
        status: z.enum(["in-progress", "in-use", "small"]),
        url: z.url(),
        // The repository, when `url` is the live site rather than the source.
        source: z.url().optional(),
        // Beside the name on /projects.
        icon: image().optional(),
        // Has a page under /work/, and a place in Selected work on the home page.
        caseStudy: z.boolean().default(false),
      })
      .refine((p) => p.caseStudy === (p.status === "in-use"), {
        message: "a project is in-use if, and only if, it has a case study",
        path: ["status"],
      }),
});

// One Markdown file per case study, all rendered by src/pages/work/[slug].astro.
// The body holds exactly three `##` sections, Problem, Approach and Outcome,
// in that order: every case study has the same structure. Inside them, `###`
// headings split the text, and Approach has the three decisions that mattered
// most in one table and the rest in a second, folded in <details>.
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
        // On a phone, show only the top left corner, large enough to read.
        screenshotCrop: z.boolean().default(false),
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
        // Selected work on the home page: a line or two to make you curious,
        // and one number to remember the project by. Quote the number, so
        // YAML doesn't read "0" as something other than text.
        cardText: z.string(),
        cardStat: z.string(),
        cardStatLabel: z.string(),
        // The short version at the top of the case study, in one line each.
        // cardFirstTry is an attempt that was dropped, if there was one.
        cardProblem: z.string(),
        cardFirstTry: z.string().optional(),
        cardApproach: z.string(),
        cardOutcome: z.string(),
        // The picture on the card, with a dark-theme version if there is one.
        // Decorative, so it has no alt text. Without one, the card shows the
        // cardVisual, else the prompt the session starts with.
        cardImage: image().optional(),
        cardImageDark: image().optional(),
        // `address`: an IP address the way ip.mlz.no shows it. `lockup`: the
        // mlz. logo.
        cardVisual: z.enum(["address", "lockup"]).optional(),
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
      .refine((d) => !(d.cardImage && d.cardVisual), {
        message: "a card has a cardImage or a cardVisual, not both",
        path: ["cardVisual"],
      })
      .refine((d) => !d.cardImageDark || d.cardImage, {
        message: "a cardImageDark needs a cardImage",
        path: ["cardImageDark"],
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

const nowLine = z.object({
  label: z.string(),
  name: z.string(),
  italic: z.boolean().default(false),
  text: z.string(),
});

// One Markdown file per month, named YYYY-MM.md. The newest is /now, the
// others are the archive at /now/YYYY-MM. The body is one `##` section per
// row, the heading being its label (Building, Work, Reading, ...).
const now = defineCollection({
  loader: glob({ pattern: "*.md", base: "src/content/now" }),
  schema: ({ image }) =>
    z.object({
      updated: z.coerce.date(),
      // Right now on the home page, which shows the newest month's: the first
      // entry is the project in the spotlight, with where it stands, and the
      // other three are lines beside it, with `italic` for the name of a
      // book. A flat list, because Biome formats the frontmatter as Markdown
      // and flattens nested YAML.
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
        nowLine,
        nowLine,
        nowLine,
      ]),
    }),
});

export const collections = { projects, work, now };
