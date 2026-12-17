# Electron

Use **Core Styles** (`@applied-entropy/styles/all.css`) unchanged in the renderer; native controls are not rebuilt.

- `main.js` exports `createMainWindow`, `openAbout` and `appMenu({ checkForUpdates, openSettings, helpUrl })`: main window (`hiddenInset` on macOS, `titleBarOverlay` on Windows/Linux with token colours following the system theme, `autoHideMenuBar`), native menu in the spec order, About opening a 320px fixed window.
- `about.html`: About composition using the Core Styles tokens. Adjust the two relative paths to `@applied-entropy/styles/all.css` and `brand/assets/mark-reversed.svg` for where you bundle them. Replace the placeholder description and links; the inline script only reads query values into `textContent`.
- Renderer: put the 3px rule at the top edge (`body::before { content: ""; position: fixed; inset: 0 0 auto; height: 3px; background: var(--ae-spectrum); z-index: 9999 }`) and add `-webkit-app-region: drag` to the toolbar row, `no-drag` on its controls. Keep the toolbar clear of the window buttons (`padding-left: 78px` on macOS; the overlay area on Windows).
- Fonts: `@applied-entropy/styles/fonts.css` (included in `all.css`) already bundles self-hosted `.woff2` files via `@font-face`; desktop native packaging can also pull TTFs from `brand/fonts/`.

`main.js` also expects `preload.js` and `index.html` from your app. Wire it up:

```js
const { app, Menu } = require('electron');
const { createMainWindow, appMenu } = require('./main');
app.whenReady().then(() => {
  Menu.setApplicationMenu(appMenu({ checkForUpdates, openSettings, helpUrl: 'https://…' }));
  createMainWindow();
});
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
```

## TV and HTPC kiosk

Rules in `DESIGN.md` ("TV (10-foot)"). Load `@applied-entropy/tv/styles.css` and `@applied-entropy/tv/bundle` (`packages/tv/`) on top of `@applied-entropy/styles/all.css`; `@applied-entropy/tv` scales the 1920 x 1080 stage and handles arrows, OK, Back and Menu.

- `createTvWindow()` in `main.js`: `kiosk: true` (full screen, no chrome), Ink `backgroundColor` so there is no white flash, menu removed, cursor hidden by injected CSS, and Ctrl+Shift+Q to quit. Call it instead of `createMainWindow()`; do not call `Menu.setApplicationMenu(appMenu(...))`.
- Remote keys: a CEC or MCE remote arrives as keyboard events (arrows, Enter, Escape or Backspace for Back, `ContextMenu` for Menu). Map any others in `@applied-entropy/tv`'s key table rather than in the app.
- For video and music apps add `app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required')` for video and music apps so playback starts without a click.
