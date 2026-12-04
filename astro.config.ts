import { defineConfig } from "astro/config";

// The site is static HTML on Firebase Hosting, and firebase.json's CSP allows
// only same-origin files: no inline <style>, no inline <script>. Everything
// below keeps Astro from inlining anything; scripts/verify.sh checks dist/.
export default defineConfig({
  site: "https://mlz.no",
  output: "static",
  // src/pages/now.astro builds dist/now.html, which firebase.json's
  // cleanUrls serves as /now. Hosting has no trailing-slash URLs to match.
  trailingSlash: "never",
  build: {
    format: "file",
    inlineStylesheets: "never",
  },
  // Astro inlines processed scripts smaller than this limit (4 KB by
  // default), which the CSP would block.
  vite: {
    build: {
      assetsInlineLimit: 0,
    },
  },
});
