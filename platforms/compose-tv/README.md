# Compose for TV (tv-material)

Not compiled here (no Android toolchain); written against `androidx.tv:tv-material` 1.0. Expect to fix imports. The `Border(inset = (-3).dp)` outset in `AESurface` is the part most worth checking on a device. Rules live in `DESIGN.md` ("TV (10-foot)"); always dark, whatever the system theme.

```kotlin
implementation("androidx.tv:tv-material:1.0.0")
```

1. Copy `Theme.kt`; adjust the package and `R` import.
2. Fonts and `mark_reversed` drawable: as in `../compose/README.md`.
3. Wrap the app: `AppliedEntropyTvTheme { ... }`. Root column gets `Modifier.safeArea()` (5%: 48dp x 27dp).
4. Sizes are the DESIGN.md px values halved. A 1080p TV runs at 960 x 540 dp (2x density), so 96 x 54 px safe area is 48 x 27dp, a 4px outline is 2dp, 52 to 80px titles are 26 to 40sp. On 4K the system scales dp, so nothing changes.
5. Focus: `AESurface` (cards, posters, buttons, bars) draws the 2dp cyan ring at a 3dp offset and pins `scale` to 1f. Lists and menus: `Modifier.focusEdge()` draws the 2dp left line; set the focused row's text to weight 700 white and its icon to `CyanBright` yourself. Filled primary buttons: `ButtonDefaults.colors(containerColor = ..., focusedContainerColor = CyanBright, focusedContentColor = Ink)`.
6. Pieces: `HintBar` (bottom start), `StatusCluster` (top end; omit on video), `AppHeader` (single-purpose shell, top start). The cross bar shell is not provided.
7. Remote: Back closes a drawer, leaves a zone, then at the root asks before exit (`BackHandler`). Menu key opens the options drawer (`onKeyEvent` on `Key.Menu`). Keep focus when the screen recomposes by saving a `FocusRequester` per screen and requesting it in a `LaunchedEffect`.

## Waves

`Waves` approximates the web ribbons: two navy ribbons behind three spectrum ones (violet at the left), rising to a crest right of centre on a 14 s `rememberInfiniteTransition` loop. The curves are simpler than the web version. For the real artwork, pre-render the layered ribbons from the web version as vector drawables (or one wide `ImageVector` per ribbon) and animate each with a `translationX` from `rememberInfiniteTransition` over 14 s, linear, repeating; draw the strip twice side by side so the loop is seamless. Keep them in a low band behind no text, off during video, still under reduced motion (`animate = false`).

## Follow-up: launcher banner

Not implemented. Android TV requires a 320 x 180 dp `android:banner` (xhdpi 640 x 360 px) on the `<application>` or leading `<activity>`, with the app name in the artwork, on Ink with the reversed flask. Without it the app does not appear on the launcher row. Also declare `android.software.leanback` (required=false if phones are supported) and the `LEANBACK_LAUNCHER` intent category.
