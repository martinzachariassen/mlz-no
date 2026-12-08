import { type CollectionEntry, getCollection } from "astro:content";

export type NowEntry = CollectionEntry<"now">;

// Every month, newest first. File names are YYYY-MM, so they sort as text.
export async function nowEntries(): Promise<NowEntry[]> {
  const entries = await getCollection("now");
  for (const { id } of entries) {
    if (!/^\d{4}-\d{2}$/.test(id)) {
      throw new Error(`now/${id}.md: the file name must be YYYY-MM`);
    }
  }
  if (!entries.length)
    throw new Error("src/content/now/ needs at least one month");
  return entries.sort((a, b) => b.id.localeCompare(a.id));
}

// "2026-12" as "December 2026", or "Dec 2026" when short.
export function monthName(id: string, short = false): string {
  const [year, month] = id.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1)).toLocaleDateString("en-GB", {
    month: short ? "short" : "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

// The body split at its `##` headings: one row per section.
export function nowRows(entry: NowEntry): { label: string; body: string }[] {
  const chunks = (entry.rendered?.html ?? "").trim().split(/(?=<h2[\s>])/);
  return chunks.map((chunk) => {
    const match = chunk.match(/^<h2[^>]*>([\s\S]*?)<\/h2>([\s\S]*)$/);
    if (!match) {
      throw new Error(
        `now/${entry.id}.md: the body must be ## sections only, with nothing before the first`,
      );
    }
    return { label: match[1], body: match[2] };
  });
}
