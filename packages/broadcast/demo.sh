#!/usr/bin/env bash
# Runs the bundle in NodeCG with the rehearsal clock on the event day, mid-schedule.
# AE_BC_NOW=2026-12-19T17:20 ./demo.sh picks another time; AE_BC_NOW= ./demo.sh uses the real time.
set -euo pipefail
cd "$(dirname "$0")"

if [ ! -d dist/bundle-assets ]; then
  pnpm --dir ../.. --filter @applied-entropy/styles --filter @applied-entropy/tv --filter @applied-entropy/broadcast build
fi

bundle_name="$(node -p 'JSON.parse(require("node:fs").readFileSync("./package.json", "utf8")).name')"
export AE_BC_NOW="${AE_BC_NOW-$(node -p 'JSON.parse(require("node:fs").readFileSync("./event.json", "utf8")).event.start.slice(0, 10) + "T13:10"')}"
base="http://localhost:9090"
echo "Dashboard: $base/"
for g in title schedule holding lower-third credits; do
  echo "Graphic:   $base/bundles/$bundle_name/graphics/$g.html"
done
echo "Rehearsal: ${AE_BC_NOW:-real time}"

exec npx --yes nodecg@2.8.2 start
