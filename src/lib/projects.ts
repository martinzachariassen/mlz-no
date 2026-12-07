import { type CollectionEntry, getCollection } from "astro:content";
import file from "../content/projects.yaml?raw";

// getCollection returns the projects sorted by id, not in the order
// projects.yaml lists them, so the order is read from the file itself.
const order = [...file.matchAll(/^- id: (\S+)$/gm)].map(([, id]) => id);

// Every project, in the order projects.yaml lists them.
export async function projects(): Promise<CollectionEntry<"projects">[]> {
  return (await getCollection("projects")).sort(
    (a, b) => order.indexOf(a.id) - order.indexOf(b.id),
  );
}
