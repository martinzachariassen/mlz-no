// Renders every mlz social card listed in tools/og/cards.json from
// tools/og/og.html with headless Chrome, or from the card's own `template` in
// the same folder. Each card lists its PNGs as
// [repo, path, size]: mlz-no's own are written in place (public/assets/social/
// for Base.astro's `image` prop, .github/assets/ for the GitHub social
// preview); the other repos' go to tools/og/out/<repo>/<path>, to be copied
// into those repos. macOS Chrome path by default (set CHROME elsewhere); the
// PNGs are committed, so this runs when a card or the design changes.
//
//   bun run og            every card
//   bun run og ip home    only these card ids

import { mkdirSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";

const ROOT = join(import.meta.dir, "..");
const OUT = join(ROOT, "tools/og/out");
const WORK = join(ROOT, "src/content/work");
const CHROME =
  process.env.CHROME ??
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const SIZES = { og: [1200, 630], github: [1280, 640] };

const { cards } = await Bun.file(join(ROOT, "tools/og/cards.json")).json();

// Every case study needs its card, or its page links an image that isn't there.
const rendered = new Set(
  cards.flatMap((card) => card.out.map(([repo, path]) => `${repo}/${path}`)),
);
for (const name of readdirSync(WORK).filter((f) => f.endsWith(".md"))) {
  const card = `mlz-no/public/assets/social/work-${name.slice(0, -3)}.png`;
  if (!rendered.has(card)) throw new Error(`tools/og/cards.json: no ${card}`);
}

const only = new Set(process.argv.slice(2));
const unknown = [...only].filter((id) => !cards.some((c) => c.id === id));
if (unknown.length) throw new Error(`unknown card: ${unknown.join(", ")}`);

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
  for (const card of cards.filter((c) => !only.size || only.has(c.id))) {
    for (const [repo, path, size] of card.out) {
      const [width, height] = SIZES[size];
      const file = repo === "mlz-no" ? join(ROOT, path) : join(OUT, repo, path);
      mkdirSync(dirname(file), { recursive: true });
      await run([
        CHROME,
        "--headless",
        "--hide-scrollbars",
        `--window-size=${width},${height}`,
        "--force-device-scale-factor=1",
        "--virtual-time-budget=4000",
        `--screenshot=${file}`,
        `http://127.0.0.1:${server.port}/tools/og/${card.template ?? "og.html"}?id=${card.id}&size=${size}`,
      ]);
      console.log(`  ${repo}/${path}`);
    }
  }
} finally {
  server.stop(true);
}
