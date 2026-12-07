package com.sahabatbk.app.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Typography
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp

val BrandBlue = Color(0xFF1D4ED8)
val BrandBlueSoft = Color(0xFFEFF6FF)
val BrandPurple = Color(0xFF7C3AED)
val BrandPurpleSoft = Color(0xFFF5F3FF)
val SurfaceWhite = Color(0xFFFFFFFF)
val CanvasOffWhite = Color(0xFFF8FAFC)
val TextPrimary = Color(0xFF0F172A)
val TextSecondary = Color(0xFF475569)
val OutlineHairline = Color(0xFFE2E8F0)

private val SahabatBkColorScheme = lightColorScheme(
    primary = BrandBlue,
    onPrimary = Color.White,
    primaryContainer = BrandBlueSoft,
    onPrimaryContainer = BrandBlue,
    secondary = BrandPurple,
    onSecondary = Color.White,
    secondaryContainer = BrandPurpleSoft,
    onSecondaryContainer = BrandPurple,
    background = CanvasOffWhite,
    onBackground = TextPrimary,
    surface = SurfaceWhite,
    onSurface = TextPrimary,
    outline = OutlineHairline
)

private val SahabatBkTypography = Typography(
    headlineSmall = TextStyle(fontSize = 22.sp, fontWeight = FontWeight.Bold, color = TextPrimary),
    titleMedium = TextStyle(fontSize = 16.sp, fontWeight = FontWeight.SemiBold, color = TextPrimary),
    bodyMedium = TextStyle(fontSize = 14.sp, lineHeight = 20.sp, color = TextSecondary),
    labelLarge = TextStyle(fontSize = 14.sp, fontWeight = FontWeight.SemiBold)
)

@Composable
fun SahabatBkTheme(content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = SahabatBkColorScheme,
        typography = SahabatBkTypography,
        content = content
    )
}
