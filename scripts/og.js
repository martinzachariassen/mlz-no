// Renders the Open Graph cards in public/assets/social/ from tools/og/og.html
// with headless Chrome: og.png for the home page and one card per section
// and case study, named as Base.astro's `image` prop expects them. macOS
// Chrome path by default (set CHROME elsewhere); the PNGs are committed, so
// this runs when a case study is added or the design changes.
//
//   bun run og

import { readdirSync } from "node:fs";
import { join } from "node:path";

const ROOT = join(import.meta.dir, "..");
const OUT = join(ROOT, "public/assets/social");
const WORK = join(ROOT, "src/content/work");
const CHROME =
  process.env.CHROME ??
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

// The h1 of each page, so the card reads like the page it links to.
const cards = [
  { file: "og.png" },
  {
    file: "projects.png",
    title: "Everything I’ve ",
    em: "made",
    eyebrow: "Work / Martin Zachariassen",
    path: "/projects",
  },
  {
    file: "now.png",
    title: "What I’m doing ",
    em: "now",
    eyebrow: "Now / Martin Zachariassen",
    path: "/now",
  },
  {
    file: "now-archive.png",
    title: "What I was doing ",
    em: "then",
    eyebrow: "Now / Martin Zachariassen",
    path: "/now",
  },
];

for (const name of readdirSync(WORK)
  .filter((f) => f.endsWith(".md"))
  .sort()) {
  const id = name.slice(0, -3);
  const source = await Bun.file(join(WORK, name)).text();
  const match = source.match(/^---\n([\s\S]*?)\n---/);
  if (!match) throw new Error(`${name}: no frontmatter`);
  const data = Bun.YAML.parse(match[1]);
  cards.push({
    file: `work-${id}.png`,
    title: data.title,
    em: data.titleEm ?? "",
    eyebrow: "Case study / Martin Zachariassen",
    path: `/work/${id}`,
  });
}

// Serve the repo root, as tools/og/og.html links /public/brand/tokens.css.
const server = Bun.serve({
  hostname: "127.0.0.1",
  port: 0,
  async fetch(req) {
    const file = Bun.file(
      join(ROOT, decodeURIComponent(new URL(req.url).pathname)),
    );
    return (await file.exists())
      ? new Response(file)
      : new Response("Not found", { status: 404 });
  },
});

// Async on purpose: spawnSync would block the event loop, and with it the
// server Chrome is fetching from.
async function run(cmd) {
  const proc = Bun.spawn({ cmd, stderr: "pipe", stdout: "pipe" });
  const [err, code] = await Promise.all([
    new Response(proc.stderr).text(),
    proc.exited,
  ]);
  if (code !== 0) throw new Error(`${cmd[0]} failed:\n${err}`);
}

try {
  for (const { file, ...query } of cards) {
    const url = `http://127.0.0.1:${server.port}/tools/og/og.html`;
    const search = Object.keys(query).length
      ? `?${new URLSearchParams(query)}`
      : "";
    await run([
      CHROME,
      "--headless",
      "--hide-scrollbars",
      "--window-size=1200,630",
      "--force-device-scale-factor=1",
      "--virtual-time-budget=4000",
      `--screenshot=${join(OUT, file)}`,
      url + search,
    ]);
    console.log(`  public/assets/social/${file}`);
  }
} finally {
  server.stop(true);
}
