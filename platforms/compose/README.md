# Jetpack Compose (Material 3)

Not compiled here (no Android toolchain); written to be idiomatic, expect to fix imports.

1. Copy `Theme.kt`; adjust the package and `R` import.
2. Fonts: copy `RedHatDisplay[wght].ttf` and `RedHatText[wght].ttf` from `brand/fonts/` to `res/font/` as `red_hat_display.ttf` and `red_hat_text.ttf` (resource names must be lowercase snake_case).
3. Add `mark_reversed` (from `brand/assets/mark-reversed.svg`) as a vector drawable.
4. Wrap the app: `AppliedEntropyTheme { ... }`. It follows the system dark setting.
5. Phone chrome: draw `SpectrumRule()` at the very top edge above the status bar (edge-to-edge, `WindowCompat.setDecorFitsSystemWindows(window, false)`), large title in `headlineMedium` (Display 800, 28). Navigation bar on `surface`; selected item uses the link colour (`onSecondaryContainer`) with the pill in `secondaryContainer`.
6. About: last row of Settings, `AboutScreen(...)`. Never the stock about dialog.
