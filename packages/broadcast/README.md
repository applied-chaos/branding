# Broadcast graphics (`@applied-entropy/broadcast`)

A private workspace [NodeCG](https://www.nodecg.dev) bundle of stream graphics: a title card, schedule, holding frame, lower thirds and end credits. Each graphic draws on a 1920 × 1080 stage built on `@applied-entropy/styles` and `@applied-entropy/tv` via `workspace:*` dependencies.

| Graphic            | Variants                                                       | Background                       |
| ------------------ | -------------------------------------------------------------- | -------------------------------- |
| `title.html`       | `a` centred lockup, `b` left editorial, `c` spectrum line      | Ink                              |
| `schedule.html`    | `a` timeline list, `b` now and the day                         | Ink                              |
| `holding.html`     | `a` feed in a frame, `b` full-bleed overlay, `c` be right back | `a` and `b` transparent, `c` Ink |
| `lower-third.html` | `a` panel, `b` two-tier                                        | Transparent                      |
| `credits.html`     | `a` centred roll, `b` two-column roll                          | Ink                              |

## Build and run

Build the workspace assets first so `dist/bundle-assets/` is populated from `@applied-entropy/styles`, `@applied-entropy/tv`, and `brand/assets/`:

```sh
pnpm build
packages/broadcast/demo.sh
```

The script starts NodeCG with the rehearsal clock at 13:10 on the event day (mid-schedule) and prints the URLs. The dashboard is at <http://localhost:9090/>. `AE_BC_NOW=2026-12-19T09:55 packages/broadcast/demo.sh` starts at another time; `AE_BC_NOW= packages/broadcast/demo.sh` uses the real time.

## Dashboard

- **Graphics:** per graphic, the variant, its options (clock, seconds, waves, countdown, up-next line, credits roll speed) and Play in / Take out.
- **Lower third:** up to two people from the event data, or a name and role typed in, the style (`a` or `b`) and side. Take puts it on air, Clear takes it off.
- **Event data:** the rehearsal time, which clocks, countdowns and the schedule run from, and the event data as JSON. Save checks it against `schemas/event.json` and rejects bad data with the reason. Reset to `event.json` reloads the file.

## In OBS

1. Add a **Browser** source with the graphic's URL (for example `http://localhost:9090/bundles/@applied-entropy/broadcast/graphics/lower-third.html`). Set **Width** 1920 and **Height** 1080.
2. Untick **Shutdown source when not visible**, so the page keeps its state and animates in each time the source is shown.
3. For lower thirds, set a **Hide transition** (Fade, 300 ms) on the source in the scene if you show and hide it from OBS.

Outside OBS, press Space on a graphic to replay the animation in.

## Files

- `package.json`: private workspace manifest (`private: true`, excluded from public npm releases) and NodeCG bundle config mounting `dist/bundle-assets/{css,js,assets,fonts}`.
- `src/`: typed ESM runtime (`mountBroadcast`, piece renderers), drop-in IIFE entry, and `applied-entropy-broadcast.css`.
- `graphics/`: the five 1920 × 1080 OBS browser sources.
- `dashboard/`: the three NodeCG operator panels.
- `extension/index.js`: seeds the replicants and handles `resetEvent`.
- `schemas/`: replicant JSON schemas enforced by NodeCG.
