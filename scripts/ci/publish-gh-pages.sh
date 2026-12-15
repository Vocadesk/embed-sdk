#!/usr/bin/env bash
# Publish dist/callcat.min.js (+ .map) to the gh-pages branch under embed/<dir>/, plus the same bytes
# as vocadesk.min.js(.map): snippets written before the CallCat rename load that file name.
# GitHub Pages serves that branch at cdn.vocadesk.com. Used by cloudbuild.yaml (staging) and
# cloudbuild-release.yaml (versioned releases).
#   usage: publish-gh-pages.sh <embed subdir, e.g. v0.staging or v1.2.3> <commit message> [index-html-file]
# Needs GH_TOKEN (fine-grained token, Contents: read/write on Vocadesk/embed-sdk).
set -euo pipefail
SUBDIR="$1"; MESSAGE="$2"; INDEX="${3:-}"
REPO_URL="${REPO_URL:-https://github.com/Vocadesk/embed-sdk.git}"  # override only for local tests
AUTH="AUTHORIZATION: basic $(printf 'x-access-token:%s' "$GH_TOKEN" | base64 -w0)"
DIR="$(mktemp -d)"
if git -c http.extraheader="$AUTH" clone -q --depth 1 --branch gh-pages "$REPO_URL" "$DIR" 2>/dev/null; then
  echo "updating existing gh-pages"
else
  echo "creating gh-pages"
  git -C "$DIR" init -q -b gh-pages
  git -C "$DIR" remote add origin "$REPO_URL"
fi
# Dec 15, 2026: Removed `echo "cdn.vocadesk.com" > "$DIR/CNAME"` because
# cdn.vocadesk.com DNS was removed from GoDaddy, and a dead CNAME on gh-pages
# makes GitHub Pages 301-redirect vocadesk.github.io/embed-sdk to the dead
# domain, breaking the embed-cdn.callcat.ai Cloudflare Worker proxy.
rm -f "$DIR/CNAME"
TARGET="$DIR/embed/$SUBDIR"
mkdir -p "$TARGET"
cp dist/callcat.min.js     "$TARGET/callcat.min.js"
cp dist/callcat.min.js.map "$TARGET/callcat.min.js.map"
cp dist/vocadesk.min.js     "$TARGET/vocadesk.min.js"      # legacy alias (same bytes, made by the vite build)
cp dist/vocadesk.min.js.map "$TARGET/vocadesk.min.js.map"
[ -n "$INDEX" ] && cp "$INDEX" "$DIR/index.html"
cd "$DIR"
git config user.name  "Cloud Build"
git config user.email "cloudbuild@users.noreply.github.com"
git add -A
git commit -q -m "$MESSAGE" || { echo "nothing to commit"; exit 0; }
git -c http.extraheader="$AUTH" push -q origin gh-pages
echo "published embed/$SUBDIR"
