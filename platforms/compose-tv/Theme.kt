package dev.appliedentropy.tv

import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.composed
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontVariation
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.tv.material3.ClickableSurfaceDefaults
import androidx.tv.material3.Border
import androidx.tv.material3.MaterialTheme
import androidx.tv.material3.Surface
import androidx.tv.material3.Text
import androidx.tv.material3.Typography
import androidx.tv.material3.darkColorScheme
import kotlin.math.PI
import kotlin.math.sin

val Ink = Color(0xFF0B0D17)
val CyanBright = Color(0xFF22D3EE)
private val Mist = Color(0xFFEEF1F6)
private val Muted = Color(0xFF8E94A6)

// Variable axes need API 26+.
private fun variable(res: Int, weight: Int) =
    Font(res, FontWeight(weight), variationSettings = FontVariation.Settings(FontVariation.weight(weight)))

val RedHatDisplay = FontFamily(listOf(800, 740, 600).map { variable(R.font.red_hat_display, it) })
val RedHatText = FontFamily(listOf(400, 600, 700).map { variable(R.font.red_hat_text, it) })

private val TvColors = darkColorScheme(
    primary = CyanBright, onPrimary = Ink,
    background = Ink, onBackground = Mist,
    surface = Color(0xFF11141F), onSurface = Mist,
    surfaceVariant = Color(0xFF0E1019), onSurfaceVariant = Muted,
    border = CyanBright, borderVariant = Color(0x1FFFFFFF),
    error = Color(0xFFF87171), onError = Ink,
)

private val Int.px get() = (this / 2f).sp

private val TvTypography = Typography(
    displayLarge = TextStyle(fontFamily = RedHatDisplay, fontWeight = FontWeight.ExtraBold, fontSize = 80.px),
    displayMedium = TextStyle(fontFamily = RedHatDisplay, fontWeight = FontWeight.ExtraBold, fontSize = 52.px),
    headlineSmall = TextStyle(fontFamily = RedHatText, fontWeight = FontWeight.SemiBold, fontSize = 28.px),
    titleMedium = TextStyle(fontFamily = RedHatText, fontSize = 32.px),
    bodyLarge = TextStyle(fontFamily = RedHatText, fontSize = 26.px),
    labelSmall = TextStyle(fontFamily = RedHatText, fontWeight = FontWeight.SemiBold, fontSize = 20.px),
)

@Composable
fun AppliedEntropyTvTheme(content: @Composable () -> Unit) {
    MaterialTheme(colorScheme = TvColors, typography = TvTypography, content = content)
}

/** 5% safe area (96 x 54 px on a 1080p stage). Apply to the root content column. */
fun Modifier.safeArea() = padding(horizontal = 48.dp, vertical = 27.dp)

/** Cards, buttons, bars: 2dp cyan ring at a 3dp offset. Scale stays 1f so focus is never scale alone. */
@Composable
fun AESurface(onClick: () -> Unit, modifier: Modifier = Modifier, shape: Shape = RoundedCornerShape(8.dp), content: @Composable () -> Unit) {
    Surface(
        onClick = onClick,
        modifier = modifier,
        shape = ClickableSurfaceDefaults.shape(shape),
        border = ClickableSurfaceDefaults.border(focusedBorder = Border(BorderStroke(2.dp, CyanBright), inset = (-3).dp, shape = shape)),
        scale = ClickableSurfaceDefaults.scale(focusedScale = 1f),
        content = { content() },
    )
}

/** Lists and menus: 2dp cyan line on the left edge while the row or a child has focus. */
fun Modifier.focusEdge(): Modifier = composed {
    var focused by remember { mutableStateOf(false) }
    onFocusChanged { focused = it.hasFocus }.drawBehind {
        if (focused) drawRect(CyanBright, size = Size(2.dp.toPx(), size.height))
    }
}

/** hints: key cap label to action, only keys that act on this screen. Place bottom start. */
@Composable
fun HintBar(hints: List<Pair<String, String>>, modifier: Modifier = Modifier) {
    Row(modifier, horizontalArrangement = Arrangement.spacedBy(20.dp), verticalAlignment = Alignment.CenterVertically) {
        hints.forEach { (key, action) ->
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                Text(
                    key,
                    style = MaterialTheme.typography.labelSmall,
                    modifier = Modifier.border(1.dp, Muted, RoundedCornerShape(11.dp)).padding(horizontal = 11.dp, vertical = 4.dp),
                )
                Text(action, style = MaterialTheme.typography.bodyLarge, color = Muted)
            }
        }
    }
}

/** Top right, every screen but video. Pass the formatted clock; network and avatar are slots. */
@Composable
fun StatusCluster(clock: String, network: @Composable () -> Unit, avatar: @Composable () -> Unit, modifier: Modifier = Modifier) {
    Row(modifier, horizontalArrangement = Arrangement.spacedBy(16.dp), verticalAlignment = Alignment.CenterVertically) {
        Text(clock, fontFamily = RedHatDisplay, fontWeight = FontWeight.ExtraBold, fontSize = 34.px, style = TextStyle(fontFeatureSettings = "tnum"))
        network()
        avatar()
    }
}

/** Single-purpose shell header: 24dp reversed flask and the app name (Display 740). Add res/drawable/mark_reversed. */
@Composable
fun AppHeader(name: String, modifier: Modifier = Modifier) {
    Row(modifier, horizontalArrangement = Arrangement.spacedBy(12.dp), verticalAlignment = Alignment.CenterVertically) {
        Image(painterResource(R.drawable.mark_reversed), contentDescription = null, modifier = Modifier.size(24.dp))
        Text(name, fontFamily = RedHatDisplay, fontWeight = FontWeight(740), fontSize = 36.px)
    }
}

private val Spectrum = listOf(0xFFC21CF0, 0xFFFF2D8A, 0xFFFF5A2D, 0xFFFF9A00, 0xFFFFE000, 0xFF3EE05A, 0xFF00C8FF, 0xFF3D5AFE, 0xFF8E2DE2).map { Color(it) }
private val Navy = listOf(Color(0xFF1B2550), Color(0xFF26357A))

private class Ribbon(val base: Float, val thickness: Float, val speed: Int, val phase: Float, val spectrum: Boolean, val alpha: Float)

private val Ribbons = listOf(
    Ribbon(.30f, .28f, 1, 0f, false, .55f), Ribbon(.38f, .22f, 1, 2.1f, false, .40f),
    Ribbon(.46f, .16f, 2, 1.2f, true, .26f), Ribbon(.52f, .10f, 2, 3.3f, true, .42f),
    Ribbon(.58f, .05f, 3, 4.6f, true, .78f),
)

/** The hero ribbons, 14 s loop, rising to a crest right of centre. Low band only, never behind text; hide during video; animate = false for reduced motion. */
@Composable
fun Waves(modifier: Modifier = Modifier, animate: Boolean = true) {
    val t by rememberInfiniteTransition(label = "waves").animateFloat(
        0f, 1f, infiniteRepeatable(tween(14_000, easing = LinearEasing), RepeatMode.Restart), label = "phase",
    )
    val loop = if (animate) t else 0f
    Canvas(modifier.fillMaxWidth().height(140.dp)) {
        Ribbons.forEach { r ->
            val top = mutableListOf<Pair<Float, Float>>()
            for (x in 0..size.width.toInt() step 8) {
                val u = x / size.width
                val a = 2 * PI * (u * 1.2 + loop * r.speed) + r.phase
                val crest = 0.35f * kotlin.math.exp(-((u - .8f) / .15f).let { it * it })
                top += x.toFloat() to size.height * (r.base + .25f * (1 - u) - crest) + 10.dp.toPx() * sin(a).toFloat()
            }
            val path = Path().apply {
                moveTo(top.first().first, top.first().second)
                top.forEach { (x, y) -> lineTo(x, y) }
                top.asReversed().forEach { (x, y) -> lineTo(x, y + size.height * r.thickness) }
                close()
            }
            drawPath(path, Brush.horizontalGradient(if (r.spectrum) Spectrum else Navy), alpha = r.alpha)
        }
    }
}
