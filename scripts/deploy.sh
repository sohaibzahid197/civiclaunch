#!/bin/sh
# Deploy all 5 sites to Cloudflare Pages (free plan, no card).
# First time: npx wrangler login   (opens browser; use the sohaibzahid9828 Cloudflare account)
set -e
cd "$(dirname "$0")/.."
WR="npx --yes wrangler@4"
TARGET=prod node rulepacks/build-packs.mjs
TARGET=prod node scripts/build-all.mjs && TARGET=prod node scripts/build-all.mjs --check
grep -q "http://" apps/planner/lib/config.mjs && { echo "local URLs in prod build"; exit 1; }
for pair in planner:civiclaunch zoning:civiclaunch-zoning buildings:civiclaunch-buildings fire:civiclaunch-fire health:civiclaunch-health; do
  dir=${pair%%:*}; name=${pair#*:}
  $WR pages project create "$name" --production-branch main --force >/dev/null 2>&1 || true
  $WR pages deploy "apps/$dir" --project-name "$name" --branch main --commit-dirty=true
done
node scripts/build-all.mjs >/dev/null   # restore local build
echo "Deployed. Planner: https://civiclaunch.pages.dev"
