#!/bin/sh
# Deploy all 5 sites to Cloudflare Pages (free plan, no card).
# First time: npx wrangler login   (opens browser; use the project account)
set -e
cd "$(dirname "$0")/.."
WR="npx --yes wrangler@4"
$WR pages project list 2>/dev/null | grep -q "civiclaunch" || {
  echo "The signed-in Cloudflare account has no CivicLaunch sites (or you are signed out). Nothing was uploaded."
  echo "Run: npx wrangler login   and choose the project's account."; exit 1; }
trap 'node rulepacks/build-packs.mjs >/dev/null; node scripts/build-all.mjs >/dev/null' EXIT   # always restore the local build
TARGET=prod node rulepacks/build-packs.mjs
TARGET=prod node scripts/build-all.mjs && TARGET=prod node scripts/build-all.mjs --check
grep -q "http://" apps/planner/lib/config.mjs && { echo "local URLs in prod build"; exit 1; }
for pair in planner:civiclaunch zoning:civiclaunch-zoning buildings:civiclaunch-buildings fire:civiclaunch-fire health:civiclaunch-health; do
  dir=${pair%%:*}; name=${pair#*:}
  $WR pages project create "$name" --production-branch main --force >/dev/null 2>&1 || true
  $WR pages deploy "apps/$dir" --project-name "$name" --branch main --commit-dirty=true
done
echo "Deployed. Planner: https://civiclaunch.pages.dev"
