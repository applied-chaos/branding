# Broadcast graphics

OBS browser sources for streams: a title card, schedule, holding frame, lower thirds and end credits. Each page draws on a 1920 × 1080 stage and takes its words from [`event.json`](event.json).

| Page | Variants | Background |
|---|---|---|
| `title.html` | `a` centred lockup, `b` left editorial, `c` spectrum line | Ink |
| `schedule.html` | `a` timeline list, `b` now and the day | Ink |
| `holding.html` | `a` feed in a frame, `b` full-bleed overlay, `c` be right back | `a` and `b` transparent, `c` Ink |
| `lower-third.html` | `a` panel, `b` two-tier | Transparent |
| `credits.html` | `a` centred roll, `b` two-column roll | Ink |

## In OBS

1. Serve this repo over HTTP on the streaming machine, for example `python3 -m http.server 8080` from the repo root. Pages read `event.json` with `fetch`, which browsers block from disk, and options go in the URL, which OBS's **Local file** mode doesn't take.
2. Add a **Browser** source with the page's URL and options, such as `http://localhost:8080/broadcast/lower-third.html?id=host`. Set **Width** 1920 and **Height** 1080.
3. Untick **Shutdown source when not visible**, so the page keeps its state and animates in each time the source is shown.
4. For lower thirds, set a **Hide transition** (Fade, 300 ms) on the source in the scene. OBS hides a browser source instantly, so the animation out comes from OBS.

Holding frame `a` leaves a 1376 × 774 window at 96, 152 for the programme feed: put the feed source beneath it in the scene and size it to the window.

## Options

| Option | Pages | Default | |
|---|---|---|---|
| `variant` | all | `a` | Which design. |
| `data` | all | `event.json` | Path or URL of the JSON. |
| `clock` | schedule, holding | `1` | `0` hides the clock. |
| `seconds` | schedule, holding | `0` | `1` adds seconds to the clock. |
| `countdown` | title | `1` | `0` hides the countdown to `event.start`. |
| `waves` | schedule, credits | `1` | `0` turns the waves off. |
| `next` | holding | `1` | `0` hides the up-next line. |
| `id` | lower third | | A key from `people`; two keys, comma-separated, for a double. |
| `title`, `subtitle` | lower third | | Text straight from the URL instead of `people`. |
| `side` | lower third | `left` | `right` mirrors it. |
| `speed` | credits | `60` | Roll speed in pixels a second. |
| `now` | all | | A fake time for rehearsals, such as `2026-12-19T13:10`. |

## event.json

- `event`: `title`, `subtitle` and `start` (local time, `2026-12-19T10:00`). The countdown runs to `start`.
- `schedule`: items with `start`, `title` and an optional `subtitle`, in order. The current item is the last one that has started; it ends when the next starts.
- `scheduleTitle`: the schedule heading. Default "Today".
- `holding.message`: the holding frame's line. Default "We'll be right back".
- `people`: lower thirds by key, each a `title` and optional `subtitle`.
- `credits.roll`: groups of `role` and `names`; `credits.end`: the closing line under the lockup.

The title card, schedule and holding frame re-read the file every 30 seconds, so schedule changes go to air without touching OBS. Every page re-reads it when shown. If a re-read fails, the last good version stays on screen.

Outside OBS, press Space to replay the animation in.
