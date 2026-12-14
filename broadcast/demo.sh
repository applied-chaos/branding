#!/usr/bin/env bash
# Runs the bundle in NodeCG with the rehearsal clock on the event day, mid-schedule.
# AE_BC_NOW=2026-12-19T17:20 ./demo.sh picks another time; AE_BC_NOW= ./demo.sh uses the real time.
set -euo pipefail
cd "$(dirname "$0")"

[ -d node_modules/nodecg ] || npm ci --no-audit --no-fund

export AE_BC_NOW="${AE_BC_NOW-$(node -p 'require("./event.json").event.start.slice(0, 10) + "T13:10"')}"
base="http://localhost:9090"
echo "Dashboard: $base/"
for g in title schedule holding lower-third credits; do echo "Graphic:   $base/bundles/ae-broadcast/graphics/$g.html"; done
echo "Rehearsal: ${AE_BC_NOW:-real time}"

exec npx nodecg start
