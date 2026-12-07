#!/usr/bin/env bash
# Serves dist/ through the Hosting emulator and asserts what firebase.json
# can't check itself — notably that `headers` is last-match-wins, so a reorder
# could silently let the catch-all max-age=0 clobber a specific cache rule.
# Deliberately narrow: skips emulator-only behaviour (traversal handling,
# compression, HTTPS) — see #29. Used by ci.yml, deploy.yml and locally,
# always after `bun run build`.
set -euo pipefail

# Matches firebase.json -> emulators.hosting.port.
PORT="${PORT:-5050}"
PROJECT="${PROJECT:-mlz-no}"

cd "$(dirname "$0")/.."

base="http://127.0.0.1:$PORT"
log="emulator.log"

if [ ! -f dist/index.html ]; then
  echo "FAIL dist/index.html is missing: run \`bun run build\` first"
  exit 1
fi

bunx firebase-tools emulators:start --only hosting \
  --project "$PROJECT" > "$log" 2>&1 &
server=$!
trap 'kill "$server" 2>/dev/null || true' EXIT

# Wait up to 60s for the emulator to bind.
up=0
for _ in $(seq 1 120); do
  if curl -sf -o /dev/null "$base/"; then up=1; break; fi
  sleep 0.5
done
if [ "$up" != "1" ]; then
  echo "FAIL emulator never came up on $base (port taken?)"
  echo "--- emulator log ---"
  cat "$log"
  exit 1
fi

fail=0
ok()  { echo "ok   $1"; }
bad() { echo "FAIL $1"; fail=1; }

# The CSP allows only same-origin files, so anything Astro inlines would be
# blocked in production while working fine in `astro dev`. The JSON-LD data
# block is the one exception: script-src does not apply to it.
inline="$(
  grep -rlE --include='*.html' '<style|[[:space:]]style=' dist || true
  grep -roE --include='*.html' '<script[^>]*>' dist \
    | grep -vE '[[:space:]]src=|type="application/ld\+json"' || true
)"
if [ -z "$inline" ]; then
  ok "dist/ has no inline styles or scripts"
else
  bad "dist/ has inline styles or scripts the CSP would block:"
  echo "$inline"
fi

# A component that sets rel and also spreads a rel passed in writes it twice,
# and browsers keep only the first: rel="me" on the profile links was lost so.
dupes="$(grep -roE --include='*.html' '<a [^>]*rel="[^"]*"[^>]* rel="' dist | cut -c1-160 || true)"
if [ -z "$dupes" ]; then
  ok "no link in dist/ has two rel attributes"
else
  bad "links in dist/ with two rel attributes:"
  echo "$dupes"
fi

# Unfinished copy is written as [Placeholder: ...] and must not ship.
placeholders="$(grep -rlF --include='*.html' --include='*.txt' --include='*.xml' '[Placeholder' dist || true)"
if [ -z "$placeholders" ]; then
  ok "dist/ has no [Placeholder] text"
else
  bad "dist/ still has [Placeholder] text:"
  echo "$placeholders"
fi

# sitemap.xml is built from src/lib/pages.ts, a list kept by hand: a new page
# that isn't added there would be missing from the sitemap and llms.txt.
missing=""
while IFS= read -r file; do
  path="/${file#dist/}"
  path="${path%.html}"
  [ "$path" = "/index" ] && path="/"
  grep -qF "<loc>https://mlz.no$path</loc>" dist/sitemap.xml || missing="$missing $path"
done < <(find dist -name '*.html' ! -name '404.html' | sort)
if [ -z "$missing" ]; then
  ok "sitemap.xml lists every page in dist/"
else
  bad "sitemap.xml is missing:$missing (add them in src/lib/pages.ts)"
fi

# Base.astro gives every indexable page a canonical URL on mlz.no and a share
# card; 404 must stay out of the index, with neither.
untagged=""
while IFS= read -r file; do
  path="/${file#dist/}"
  path="${path%.html}"
  [ "$path" = "/index" ] && path="/"
  if ! grep -qF "<link rel=\"canonical\" href=\"https://mlz.no$path\">" "$file" ||
    ! grep -qF '<meta property="og:image" content="https://mlz.no/' "$file"; then
    untagged="$untagged ${file#dist/}"
  fi
done < <(find dist -name '*.html' ! -name '404.html' | sort)
if [ -z "$untagged" ]; then
  ok "every page in dist/ has a canonical URL and an og:image"
else
  bad "missing canonical or og:image:$untagged (render them through Base.astro)"
fi

# Each card is a PNG committed by scripts/og.js: a new case study needs one.
nocard="$(grep -ohE '<meta property="og:image" content="https://mlz.no/[^"]+"' dist -r --include='*.html' |
  sed -E 's|.*content="https://mlz.no/||; s|"$||' | sort -u |
  while IFS= read -r card; do [ -f "dist/$card" ] || echo " $card"; done)"
if [ -z "$nocard" ]; then
  ok "every og:image exists in dist/"
else
  bad "og:image points at missing files:$nocard (run bun run og)"
fi
if grep -qF '<meta name="robots" content="noindex"' dist/404.html &&
  ! grep -qF 'rel="canonical"' dist/404.html; then
  ok "404.html is noindex, with no canonical"
else
  bad "404.html must be noindex and have no canonical"
fi

# Base.astro loads the analytics.mlz.no tracker: a page that bypasses it is
# never counted, and nothing else would notice.
untracked="$(grep -rLF --include='*.html' 'src="https://t.mlz.no/api/script.js"' dist || true)"
if [ -z "$untracked" ]; then
  ok "every page in dist/ loads the analytics.mlz.no tracker"
else
  bad "pages without the analytics.mlz.no tracker (render them through Base.astro):"
  echo "$untracked"
fi

# Response headers for a URL, one per line.
headers() { curl -s -D - -o /dev/null "$1"; }

# Responses are captured before grepping: piping curl into `grep -q` lets grep
# exit early, curl then fails on SIGPIPE and pipefail flips the result.

# Catches a deleted/mistyped header, otherwise invisible until someone scans the site.
root_headers="$(headers "$base/")"
for header in content-security-policy strict-transport-security x-content-type-options x-frame-options referrer-policy permissions-policy; do
  if grep -qi "^$header:" <<< "$root_headers"; then
    ok "header $header present"
  else
    bad "header $header missing"
  fi
done

# 404.html's filename is the whole contract with Hosting; a rename degrades silently.
status="$(curl -s -o /dev/null -w '%{http_code}' "$base/nope")"
body="$(curl -s "$base/nope")"
if [ "$status" = "404" ] && grep -q 'notfound-home' <<< "$body"; then
  ok "unknown path serves the custom 404 page"
else
  bad "unknown path did not serve the custom 404 page (status $status)"
fi

# Confirms firebase.json's ignore list keeps it from ever being served.
if [ "$(curl -s -o /dev/null -w '%{http_code}' "$base/firebase.json")" = "404" ]; then
  ok "firebase.json is not served"
else
  bad "firebase.json is served"
fi

# Without revalidation, a deploy could stay invisible for Hosting's default hour of caching.
if grep -qi '^cache-control:.*must-revalidate' <<< "$root_headers"; then
  ok "HTML is revalidated"
else
  bad "HTML is not revalidated"
fi

# Astro's hashed bundles are the only files that may be cached forever.
bundle="$(cd dist && find _astro -name '*.css' | head -n 1)"
if [ -z "$bundle" ]; then
  bad "dist/_astro/ has no CSS bundle (cannot check its cache policy)"
elif grep -qi '^cache-control:.*max-age=31536000, immutable' <<< "$(headers "$base/$bundle")"; then
  ok "/_astro/ bundles are immutable"
else
  bad "/$bundle is not cached as immutable"
fi

# Each page has one URL: cleanUrls must redirect the .html form to it.
loc="$(headers "$base/index.html" | grep -i '^location:' || true)"
if grep -qE '^[Ll]ocation: /\s*$' <<< "$loc"; then
  ok "/index.html redirects to /"
else
  bad "/index.html does not redirect to / (cleanUrls off?)"
fi

# Favicon has a stable URL, so it must not be immutable (200 checked first so
# a missing/renamed file can't pass this vacuously).
favicon="$base/brand/logo/crown-icon-light.svg"
if [ "$(curl -s -o /dev/null -w '%{http_code}' "$favicon")" != "200" ]; then
  bad "favicon is not served (cannot check its cache policy)"
elif grep -qi '^cache-control:.*immutable' <<< "$(headers "$favicon")"; then
  bad "favicon marked immutable"
else
  ok "favicon is served and not immutable"
fi

# The brand baseline is linked live from other origins (BRAND.md).
for path in /brand/tokens.css /brand/tokens.json /brand/brand.json /brand/tailwind.css /brand/BRAND.md /brand/logo/crown-lockup-horizontal-light.svg /llms.txt /sitemap.xml /robots.txt; do
  status="$(curl -s -o /dev/null -w '%{http_code}' "$base$path")"
  if [ "$status" = "200" ]; then ok "$path is served"; else bad "$path returned $status"; fi
done

# Cross-origin <link> + @font-face and fetch() need CORS; a reorder or a
# narrowed glob would break every consumer at once.
for path in /brand/tokens.css /brand/fonts/geist-mono-variable.woff2; do
  if grep -qi '^access-control-allow-origin: \*' <<< "$(headers "$base$path")"; then
    ok "$path allows any origin"
  else
    bad "$path is missing access-control-allow-origin: *"
  fi
done

# Folder URLs handed out in BRAND.md must not 404 (no directory listing).
for path in /brand /brand/ /brand/logo/; do
  loc="$(headers "$base$path" | grep -i '^location:' || true)"
  if echo "$loc" | grep -q '/brand/BRAND.md'; then
    ok "$path redirects to the brand guide"
  else
    bad "$path does not redirect to /brand/BRAND.md"
  fi
done

# Stable URLs that change with the baseline: cached, never immutable.
brand_cc="$(headers "$base/brand/tokens.css" | grep -i '^cache-control:' || true)"
if echo "$brand_cc" | grep -qi 'max-age=3600' && ! echo "$brand_cc" | grep -qi 'immutable'; then
  ok "brand files cached for an hour, not immutable"
else
  bad "unexpected brand cache policy: $brand_cc"
fi

if grep -qi '^content-type: text/markdown; charset=utf-8' <<< "$(headers "$base/brand/BRAND.md")"; then
  ok "markdown served as UTF-8"
else
  bad "markdown is not served as text/markdown; charset=utf-8"
fi

# RFC 9116: served at the well-known URL (a rewrite, see firebase.json) and
# not yet expired.
security="$(curl -sf "$base/.well-known/security.txt" || true)"
expires="$(sed -n 's/^Expires: //p' <<< "$security")"
if [ -z "$expires" ]; then
  bad "/.well-known/security.txt is not served or has no Expires"
elif [[ "$expires" > "$(date -u +%Y-%m-%dT%H:%M:%S)" ]]; then
  ok "/.well-known/security.txt is served and not expired"
else
  bad "/.well-known/security.txt expired on $expires"
fi

if [ "$fail" -ne 0 ]; then
  echo "--- emulator log ---"
  cat "$log"
fi
exit "$fail"
