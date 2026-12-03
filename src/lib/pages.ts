import { getCollection, getEntry } from "astro:content";
import { monthName, nowEntries } from "./now";

export const site = "https://mlz.no";

export interface Page {
  path: string;
  title: string;
  description: string;
  // Only where the content says when it changed: a wrong date is worse than none.
  lastmod?: Date;
}

// Every page on the site but 404, for sitemap.xml and llms.txt.
// scripts/verify.sh fails if dist/ has a page that is not listed here.
export async function pages(): Promise<Page[]> {
  const [latest, ...earlier] = await nowEntries();
  const work = await Promise.all(
    (await getCollection("work")).map(async (entry) => ({
      path: `/work/${entry.id}`,
      title: (await getEntry(entry.data.project)).data.name,
      description: entry.data.description,
    })),
  );

  return [
    {
      path: "/",
      title: "Home",
      description:
        "Who Martin is, selected work, the apps coming next, and how to get in touch",
    },
    {
      path: "/projects",
      title: "Work",
      description:
        "Every project, filterable by category, with case studies marked",
    },
    ...work,
    {
      path: "/apps",
      title: "Apps",
      description:
        "Apps in progress, with milestones, progress and a build log",
    },
    {
      path: "/now",
      title: "Now",
      description: "What Martin is doing now, updated about monthly",
      lastmod: latest.data.updated,
    },
    ...earlier.map((entry) => ({
      path: `/now/${entry.id}`,
      title: `Now, ${monthName(entry.id)}`,
      description: `What Martin was doing in ${monthName(entry.id)}`,
      lastmod: entry.data.updated,
    })),
  ];
}
