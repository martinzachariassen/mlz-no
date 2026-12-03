import type { APIRoute } from "astro";
import { site } from "../lib/pages";

// RFC 9116. Built to dist/security.txt, because Hosting's ignore list drops
// dot-folders like .well-known/; firebase.json rewrites the well-known URL
// to it. Expires is set from the build, less than a year ahead as the RFC
// asks, so every deploy renews it. Without a deploy for 180 days it lapses.
const lifetime = 180 * 24 * 60 * 60 * 1000;

export const GET: APIRoute = () => {
  const expires = new Date(Date.now() + lifetime);
  expires.setUTCHours(0, 0, 0, 0);

  const body = `Contact: mailto:hi@mlz.no
Expires: ${expires.toISOString()}
Preferred-Languages: en, no
Canonical: ${site}/.well-known/security.txt
`;

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
