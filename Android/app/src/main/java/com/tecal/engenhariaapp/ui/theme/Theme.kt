package com.tecal.engenhariaapp.ui.theme

import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Shapes
import androidx.compose.material3.Typography
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.tecal.engenhariaapp.domain.model.ThemeMode

// Paleta Corporativa Web TECAL Engenharia (Fundo Branco + Menus Brancos)
val TecalNavy = Color(0xFF0F2D52)
val TecalSlate900 = Color(0xFF0F172A)
val TecalSlate600 = Color(0xFF475569)
val TecalSlate500 = Color(0xFF64748B)
val TecalSlate100 = Color(0xFFF1F5F9)
val TecalSlate50 = Color(0xFFF8FAFC)
val TecalBorder = Color(0xFFE2E8F0)

val TecalOrange = Color(0xFFEA580C)
val TecalOrangeLight = Color(0xFFFFF7ED)
val TecalOrangeBorder = Color(0xFFFED7AA)

val TecalSky = Color(0xFF0369A1)
val TecalSkyLight = Color(0xFFF0F9FF)
val TecalSkyBorder = Color(0xFFBAE6FD)

val TecalSuccess = Color(0xFF047857)
val TecalSuccessLight = Color(0xFFECFDF5)
val TecalSuccessBorder = Color(0xFFA7F3D0)

val TecalWarning = Color(0xFFB45309)
val TecalWarningLight = Color(0xFFFFFBEB)
val TecalWarningBorder = Color(0xFFFDE68A)

val TecalError = Color(0xFFBE123C)
val TecalErrorLight = Color(0xFFFFF1F2)
val TecalErrorBorder = Color(0xFFFECDD3)

@Immutable
data class TecalSemanticColors(
    val success: Color,
    val successContainer: Color,
    val successBorder: Color,
    val warning: Color,
    val warningContainer: Color,
    val warningBorder: Color,
    val sky: Color,
    val skyContainer: Color,
    val skyBorder: Color,
    val orange: Color,
    val orangeContainer: Color,
    val orangeBorder: Color,
    val errorBorder: Color
)

@Immutable
data class TecalSpacing(
    val xs: Dp = 4.dp,
    val sm: Dp = 8.dp,
    val md: Dp = 12.dp,
    val lg: Dp = 16.dp,
    val xl: Dp = 24.dp
)

@Immutable
data class TecalElevation(
    val none: Dp = 0.dp,
    val card: Dp = 0.dp,
    val raised: Dp = 2.dp
)

private val WebSemanticColors = TecalSemanticColors(
    success = TecalSuccess,
    successContainer = TecalSuccessLight,
    successBorder = TecalSuccessBorder,
    warning = TecalWarning,
    warningContainer = TecalWarningLight,
    warningBorder = TecalWarningBorder,
    sky = TecalSky,
    skyContainer = TecalSkyLight,
    skyBorder = TecalSkyBorder,
    orange = TecalOrange,
    orangeContainer = TecalOrangeLight,
    orangeBorder = TecalOrangeBorder,
    errorBorder = TecalErrorBorder
)

val LocalTecalSemanticColors = staticCompositionLocalOf { WebSemanticColors }
val LocalTecalSpacing = staticCompositionLocalOf { TecalSpacing() }
val LocalTecalElevation = staticCompositionLocalOf { TecalElevation() }

private val TecalWebColorScheme = lightColorScheme(
    primary = TecalNavy,
    onPrimary = Color.White,
    primaryContainer = TecalSlate100,
    onPrimaryContainer = TecalSlate900,
    secondary = TecalOrange,
    onSecondary = Color.White,
    secondaryContainer = TecalOrangeLight,
    onSecondaryContainer = Color(0xFF9A3412),
    background = Color.White,
    onBackground = TecalSlate900,
    surface = Color.White,
    onSurface = TecalSlate900,
    surfaceVariant = TecalSlate50,
    onSurfaceVariant = TecalSlate500,
    outline = TecalBorder,
    outlineVariant = TecalBorder,
    error = TecalError,
    onError = Color.White,
    errorContainer = TecalErrorLight,
    onErrorContainer = TecalError
)

private val TecalTypography = Typography(
    headlineSmall = TextStyle(fontSize = 22.sp, lineHeight = 28.sp, fontWeight = FontWeight.Bold),
    titleLarge = TextStyle(fontSize = 18.sp, lineHeight = 24.sp, fontWeight = FontWeight.Bold),
    titleMedium = TextStyle(fontSize = 16.sp, lineHeight = 22.sp, fontWeight = FontWeight.SemiBold),
    titleSmall = TextStyle(fontSize = 14.sp, lineHeight = 20.sp, fontWeight = FontWeight.SemiBold),
    bodyLarge = TextStyle(fontSize = 15.sp, lineHeight = 22.sp, fontWeight = FontWeight.Normal),
    bodyMedium = TextStyle(fontSize = 14.sp, lineHeight = 20.sp, fontWeight = FontWeight.Normal),
    bodySmall = TextStyle(fontSize = 12.sp, lineHeight = 16.sp, fontWeight = FontWeight.Normal),
    labelLarge = TextStyle(fontSize = 13.sp, lineHeight = 18.sp, fontWeight = FontWeight.SemiBold),
    labelMedium = TextStyle(fontSize = 12.sp, lineHeight = 16.sp, fontWeight = FontWeight.Medium),
    labelSmall = TextStyle(fontSize = 11.sp, lineHeight = 14.sp, fontWeight = FontWeight.Medium)
)

private val TecalShapes = Shapes(
    extraSmall = RoundedCornerShape(6.dp),
    small = RoundedCornerShape(8.dp),
    medium = RoundedCornerShape(12.dp),
    large = RoundedCornerShape(16.dp),
    extraLarge = RoundedCornerShape(20.dp)
)

@Composable
fun TecalEngenhariaTheme(
    @Suppress("UNUSED_PARAMETER") themeMode: ThemeMode = ThemeMode.LIGHT,
    content: @Composable () -> Unit
) {
    CompositionLocalProvider(
        LocalTecalSemanticColors provides WebSemanticColors,
        LocalTecalSpacing provides TecalSpacing(),
        LocalTecalElevation provides TecalElevation()
    ) {
        MaterialTheme(
            colorScheme = TecalWebColorScheme,
            typography = TecalTypography,
            shapes = TecalShapes,
            content = content
        )
    }
}

object TecalTheme {
    val semantic: TecalSemanticColors
        @Composable get() = LocalTecalSemanticColors.current
    val spacing: TecalSpacing
        @Composable get() = LocalTecalSpacing.current
    val elevation: TecalElevation
        @Composable get() = LocalTecalElevation.current
}
