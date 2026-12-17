# Web-tech TV targets

Android TV and Google TV WebView, webOS and Tizen apps are a web build of the TV specialist layer: `@applied-entropy/styles/all.css` plus `@applied-entropy/tv/styles.css` and `@applied-entropy/tv/bundle` (`packages/tv/`, rules in `DESIGN.md`, "TV (10-foot)"). Not packaged or tested on any device here.

- **Stage:** design at 1920 x 1080. Set `<meta name="viewport" content="width=1920, height=1080">` and let `@applied-entropy/tv` scale the stage whole for 720p and 4K panels.
- **Fonts:** bundled through `@applied-entropy/styles/fonts.css` (`@font-face` `.woff2` assets from `brand/fonts/`). Nothing loads from a CDN.
- **Back:** `@applied-entropy/tv` handles Back and routes it through the Remote Rule (close drawer, leave zone, confirm exit). Do not add your own handler.
  - webOS: Back is key code 461 (no named `key`). Exit with `webOS.platformBack()` or `window.close()` once the confirm is accepted.
  - Tizen: Back is 10009. Media keys (play, pause, stop, rewind, forward) and colour keys are not delivered until registered: `tizen.tvinputdevice.registerKey('MediaPlayPause')`, etc. Exit with `tizen.application.getCurrentApplication().exit()`.
  - Android TV WebView: `KEYCODE_BACK` arrives as `Escape` (or `GoBack`) only if the host activity forwards it; intercept `onBackPressed` / `OnBackPressedCallback` and dispatch the key to the WebView, finishing the activity when the page says it is at the root.
- **Focus:** the WebView needs `requestFocus()` and `isFocusableInTouchMode = true` or arrows do nothing on first load.
- **Android TV shell:** same launcher requirements as `../compose-tv/README.md` (320 x 180 dp banner, leanback feature).
