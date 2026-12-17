package dev.appliedentropy.theme

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontVariation
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.foundation.Image

private val Ink = Color(0xFF0B0D17)

// res/font/red_hat_display.ttf and red_hat_text.ttf (variable fonts from brand/fonts/, renamed to snake_case).
// Variable axes need API 26+.
private fun variable(res: Int, weight: Int) =
    Font(res, FontWeight(weight), variationSettings = FontVariation.Settings(FontVariation.weight(weight)))

val RedHatDisplay = FontFamily(listOf(800, 740, 600, 400).map { variable(R.font.red_hat_display, it) })
val RedHatText = FontFamily(listOf(400, 600).map { variable(R.font.red_hat_text, it) })

private val LightColors = lightColorScheme(
    primary = Color(0xFF06B6D4), onPrimary = Ink,
    background = Color(0xFFF6F7F9), onBackground = Ink,
    surface = Color.White, onSurface = Ink,
    surfaceVariant = Color(0xFFEFF1F4), onSurfaceVariant = Color(0xFF5B6072),
    outline = Color(0x140B0D17),
    secondaryContainer = Color(0x1A06B6D4), onSecondaryContainer = Color(0xFF0E7490),
    error = Color(0xFFB91C1C), onError = Color.White,
)

private val DarkColors = darkColorScheme(
    primary = Color(0xFF22D3EE), onPrimary = Ink,
    background = Ink, onBackground = Color(0xFFEEF1F6),
    surface = Color(0xFF11141F), onSurface = Color(0xFFEEF1F6),
    surfaceVariant = Color(0xFF0E1019), onSurfaceVariant = Color(0xFF8E94A6),
    outline = Color(0x12FFFFFF),
    secondaryContainer = Color(0x1F22D3EE), onSecondaryContainer = Color(0xFF67E8F9),
    error = Color(0xFFF87171), onError = Ink,
)

private val AETypography = Typography(
    headlineMedium = TextStyle(fontFamily = RedHatDisplay, fontWeight = FontWeight.ExtraBold, fontSize = 28.sp, lineHeight = 31.sp),
    titleLarge = TextStyle(fontFamily = RedHatDisplay, fontWeight = FontWeight.ExtraBold, fontSize = 20.sp),
    bodyLarge = TextStyle(fontFamily = RedHatText, fontSize = 17.sp),
    bodyMedium = TextStyle(fontFamily = RedHatText, fontSize = 15.sp),
    labelLarge = TextStyle(fontFamily = RedHatText, fontWeight = FontWeight.SemiBold, fontSize = 15.sp),
    bodySmall = TextStyle(fontFamily = RedHatText, fontSize = 13.sp),
)

@Composable
fun AppliedEntropyTheme(dark: Boolean = isSystemInDarkTheme(), content: @Composable () -> Unit) {
    MaterialTheme(colorScheme = if (dark) DarkColors else LightColors, typography = AETypography, content = content)
}

val SpectrumBrush = Brush.horizontalGradient(
    0f to Color(0xFFC21CF0), 0.14f to Color(0xFFFF2D8A), 0.28f to Color(0xFFFF5A2D),
    0.40f to Color(0xFFFF9A00), 0.50f to Color(0xFFFFE000), 0.62f to Color(0xFF3EE05A),
    0.76f to Color(0xFF00C8FF), 0.90f to Color(0xFF3D5AFE), 1f to Color(0xFF8E2DE2),
)

@Composable
fun SpectrumRule(modifier: Modifier = Modifier) {
    Box(modifier.fillMaxWidth().height(3.dp).background(SpectrumBrush))
}

@Composable
fun AboutScreen(name: String, version: String, summary: String, links: @Composable ColumnScope.() -> Unit) {
    Column(Modifier.fillMaxWidth().background(MaterialTheme.colorScheme.background)) {
        Column(Modifier.fillMaxWidth().background(Ink).padding(horizontal = 24.dp, vertical = 28.dp), horizontalAlignment = Alignment.CenterHorizontally) {
            Image(painterResource(R.drawable.mark_reversed), contentDescription = null, modifier = Modifier.size(64.dp))
            Text(name, color = Color.White, fontFamily = RedHatDisplay, fontWeight = FontWeight(740), fontSize = 24.sp, modifier = Modifier.padding(top = 16.dp))
            Text(version, color = Color(0xFF8E94A6), style = MaterialTheme.typography.bodySmall, modifier = Modifier.padding(top = 6.dp))
        }
        SpectrumRule()
        Column(Modifier.fillMaxWidth().padding(horizontal = 28.dp, vertical = 24.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(10.dp)) {
            Text(summary, style = MaterialTheme.typography.bodySmall, textAlign = TextAlign.Center)
            links()
        }
    }
}
