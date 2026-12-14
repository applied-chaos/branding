# Broadcast graphics

A [NodeCG](https://www.nodecg.dev) bundle of stream graphics: a title card, schedule, holding frame, lower thirds and end credits. Each graphic draws on a 1920 × 1080 stage. The dashboard picks every graphic's variant and options, plays them in and out, takes lower thirds and edits the event data.

| Graphic | Variants | Background |
|---|---|---|
| `title.html` | `a` centred lockup, `b` left editorial, `c` spectrum line | Ink |
| `schedule.html` | `a` timeline list, `b` now and the day | Ink |
| `holding.html` | `a` feed in a frame, `b` full-bleed overlay, `c` be right back | `a` and `b` transparent, `c` Ink |
| `lower-third.html` | `a` panel, `b` two-tier | Transparent |
| `credits.html` | `a` centred roll, `b` two-column roll | Ink |

## Run it

Needs Node.js and npm. This folder is both the bundle and the NodeCG project (NodeCG installed as a dependency).

```sh
broadcast/demo.sh
```

The script installs NodeCG on first run, starts it with the rehearsal clock at 13:10 on the event day (mid-schedule) and prints the URLs. The dashboard is at <http://localhost:9090/>; the Graphics tab there lists each graphic's URL. `AE_BC_NOW=2026-12-19T09:55 broadcast/demo.sh` starts at another time; `AE_BC_NOW= broadcast/demo.sh` uses the real time. For a show, run `npm start` in this folder instead: it keeps the last rehearsal time, which the Event data panel can clear.

## Dashboard

- **Graphics:** per graphic, the variant, its options (clock, seconds, waves, countdown, up-next line, credits roll speed) and Play in / Take out. A change to the variant or options redraws the graphic straight away; one that's on air plays in again.
- **Lower third:** up to two people from the event data, or a name and role typed in, the style (`a` or `b`) and side. Take puts it on air, Clear takes it off.
- **Event data:** the rehearsal time, which clocks, countdowns and the schedule run from, and the event data as JSON. Save checks it against `schemas/event.json` and rejects bad data with the reason. Reset to event.json reloads the file.

NodeCG keeps all of this in replicants (`event`, `layout`, `lowerThird`, `rehearsal`) in `db/`, so it survives restarts. `event.json` only seeds the first run and the reset.

## In OBS

1. Add a **Browser** source with the graphic's URL, such as `http://localhost:9090/bundles/ae-broadcast/graphics/lower-third.html`. Set **Width** 1920 and **Height** 1080.
2. Untick **Shutdown source when not visible**, so the page keeps its state and animates in each time the source is shown.
3. For lower thirds, set a **Hide transition** (Fade, 300 ms) on the source in the scene if you show and hide it from OBS. Taken out from the dashboard, graphics animate out themselves.

Showing a source in OBS plays it in, as Play in does. Holding frame `a` leaves a 1376 × 774 window at 96, 152 for the programme feed: put the feed source beneath it in the scene and size it to the window.

Outside OBS, press Space on a graphic to replay the animation in.

## Event data

- `event`: `title`, `subtitle` and `start` (local time, `2026-12-19T10:00`). The countdown runs to `start`.
- `schedule`: items with `start`, `title` and an optional `subtitle`, in order. The current item is the last one that has started; it ends when the next starts.
- `scheduleTitle`: the schedule heading. Default "Today".
- `holding.message`: the holding frame's line. Default "We'll be right back".
- `people`: lower thirds by key, each a `title` and optional `subtitle`.
- `credits.roll`: groups of `role` and `names`; `credits.end`: the closing line under the lockup.

The title card, schedule and holding frame redraw as soon as the data changes. Lower thirds and credits pick it up the next time they play in, so an edit never jumps them on air.

## Files

- `package.json`: the bundle manifest. It mounts the library's `css/`, `js/`, `assets/` and `fonts/` into the bundle, so graphics use the same files as the rest of the brand.
- `graphics/`: the five graphics; `js/ae-broadcast.js` draws them.
- `dashboard/`: the three panels.
- `extension/index.js`: seeds the replicants and handles the reset.
- `schemas/`: replicant schemas; NodeCG rejects writes that don't match.
