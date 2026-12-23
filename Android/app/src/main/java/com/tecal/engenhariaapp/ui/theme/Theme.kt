package com.tecal.engenhariaapp.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

val TecalBlue = Color(0xFF0F2D52)
<<<<<<< HEAD
val TecalBlueLight = Color(0xFFE6EDF5)
val TecalOrange = Color(0xFFF97316)
val TecalOrangeLight = Color(0xFFFFF3EB)
val TecalBackground = Color(0xFFF1F5F9)
val TecalOutline = Color(0xFFCBD5E1)

private val TecalColorScheme = lightColorScheme(
    primary = TecalBlue,
    onPrimary = Color.White,
    primaryContainer = TecalBlueLight,
    onPrimaryContainer = TecalBlue,
    secondary = TecalOrange,
    onSecondary = Color.White,
    secondaryContainer = TecalOrangeLight,
    onSecondaryContainer = Color(0xFF9A3412),
    background = TecalBackground,
    onBackground = Color(0xFF0F172A),
    surface = Color.White,
    onSurface = Color(0xFF0F172A),
    surfaceVariant = Color(0xFFF8FAFC),
    outlineVariant = TecalOutline
=======
val TecalOrange = Color(0xFFF97316)
val TecalBackground = Color(0xFFF8FAFC)

private val TecalColorScheme = lightColorScheme(
    primary = TecalBlue,
    secondary = TecalOrange,
    background = TecalBackground,
    surface = Color.White,
    onPrimary = Color.White,
    onSecondary = Color.White
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
)

@Composable
fun TecalEngenhariaTheme(content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = TecalColorScheme,
        content = content
    )
}
