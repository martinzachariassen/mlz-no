import { type CollectionEntry, getCollection } from "astro:content";
import { projects } from "./projects";

// Every case study, in the order projects.yaml lists their projects: the
// order of the carousel on the home page and of the numbers on /work/.
export async function caseStudies(): Promise<CollectionEntry<"work">[]> {
  const order = (await projects()).map((p) => p.id);
  return (await getCollection("work")).sort(
    (a, b) =>
      order.indexOf(a.data.project.id) - order.indexOf(b.data.project.id),
  );
}
