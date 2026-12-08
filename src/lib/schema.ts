import { site } from "./pages";

// schema.org JSON-LD shared by the pages. The full Person lives on the home
// page; other pages point at it by @id, with name and url repeated because
// crawlers don't follow an @id to another page.
export const personId = `${site}/#person`;
export const websiteId = `${site}/#website`;

export const author = {
  "@type": "Person",
  "@id": personId,
  name: "Martin Zachariassen",
  url: `${site}/`,
};

export const person = {
  ...author,
  jobTitle: "Backend developer and architect",
  worksFor: { "@type": "Organization", name: "Storebrand Livsforsikring" },
  email: "hi@mlz.no",
  alumniOf: { "@type": "CollegeOrUniversity", name: "Griffith University" },
  homeLocation: {
    "@type": "Place",
    name: "Oslo, Norway",
  },
  knowsAbout: [
    "Backend systems",
    "System architecture",
    "APIs",
    "DevOps",
    "Observability",
  ],
  sameAs: [
    "https://github.com/martinzachariassen",
    "https://linkedin.com/in/martinzachariassen",
  ],
};
