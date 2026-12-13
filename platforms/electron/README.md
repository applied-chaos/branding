# Electron

Use `css/applied-entropy.css` unchanged in the renderer; native controls are not rebuilt.

- `main.js` exports `createMainWindow`, `openAbout` and `appMenu({ checkForUpdates, openSettings, helpUrl })`: main window (`hiddenInset` on macOS, `titleBarOverlay` on Windows/Linux with token colours following the system theme, `autoHideMenuBar`), native menu in the spec order, About opening a 320px fixed window.
- `about.html`: About composition using the stylesheet tokens. Adjust the two relative paths to the stylesheet and `assets/mark-reversed.svg` for where you bundle them. Replace the placeholder description and links; the inline script only reads query values into `textContent`.
- Renderer: put the 3px rule at the top edge (`body::before { content: ""; position: fixed; inset: 0 0 auto; height: 3px; background: var(--ae-spectrum); z-index: 9999 }`) and add `-webkit-app-region: drag` to the toolbar row, `no-drag` on its controls. Keep the toolbar clear of the window buttons (`padding-left: 78px` on macOS; the overlay area on Windows).
- Fonts: the stylesheet already declares `@font-face`; bundle `fonts/` beside it.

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
