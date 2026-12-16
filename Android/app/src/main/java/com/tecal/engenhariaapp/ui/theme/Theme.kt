package com.tecal.engenhariaapp.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

val TecalBlue = Color(0xFF0F2D52)
val TecalOrange = Color(0xFFF97316)
val TecalBackground = Color(0xFFF8FAFC)

private val TecalColorScheme = lightColorScheme(
    primary = TecalBlue,
    secondary = TecalOrange,
    background = TecalBackground,
    surface = Color.White,
    onPrimary = Color.White,
    onSecondary = Color.White
)

@Composable
fun TecalEngenhariaTheme(content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = TecalColorScheme,
        content = content
    )
}
