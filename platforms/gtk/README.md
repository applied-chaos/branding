# GTK4 / libadwaita

Not run here (no GTK toolchain). Files: `style.css` (light and shared), `style-dark.css` (dark overrides).

## Load

Libadwaita apps: ship them as GResources named `style.css` and `style-dark.css` under the app's resource base path (`/org/example/App/`). Adw loads `style.css` always and `style-dark.css` when dark.

Plain GTK:

```python
provider = Gtk.CssProvider()
provider.load_from_path("style.css")
Gtk.StyleContext.add_provider_for_display(Gdk.Display.get_default(), provider, Gtk.STYLE_PROVIDER_PRIORITY_APPLICATION)
```

## Fonts

Install the Red Hat TTFs from `brand/fonts/` per user (`~/.local/share/fonts/`) or ship them in the Flatpak (`/app/share/fonts`) and run `fc-cache`. Or register at startup with `FcConfigAppFontAddFile` (PyGObject: `ctypes` on libfontconfig).

## Pieces

- Top-edge rule: first child of the root box: `Gtk.Box` with CSS class `ae-spectrum-rule`.
- Sidebar: `AdwNavigationSplitView`, small flask (22px `mark-small.svg`) plus app name at the top of the sidebar header.
- About: a custom 320px non-resizable `Adw.Window`, never `AdwAboutDialog`. Top `.ae-about-band` (reversed flask 64px, `.ae-display` name, `.ae-version`), then `.ae-spectrum-rule`, then the panel. Opened from the primary menu (Preferences, Keyboard Shortcuts, About; Quit is Ctrl+Q only).
