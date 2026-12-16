package com.tecal.engenhariaapp.util

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.net.Uri
import android.os.Build
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import java.io.File
import java.io.FileOutputStream

object ImageOptimizer {
    suspend fun compressToWebP(context: Context, sourceUri: Uri, fileName: String): File =
        withContext(Dispatchers.IO) {
            val photosDir = File(context.filesDir, "photos").apply { mkdirs() }
            val destFile = File(photosDir, "$fileName.webp")

            val original = context.contentResolver.openInputStream(sourceUri)?.use { input ->
                BitmapFactory.decodeStream(input)
            } ?: throw IllegalStateException("Não foi possível decodificar a imagem.")

            val maxWidth = 1280
            val scaled = if (original.width > maxWidth) {
                val ratio = maxWidth.toFloat() / original.width.toFloat()
                val newHeight = (original.height * ratio).toInt()
                Bitmap.createScaledBitmap(original, maxWidth, newHeight, true)
            } else {
                original
            }

            val format = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                Bitmap.CompressFormat.WEBP_LOSSY
            } else {
                @Suppress("DEPRECATION")
                Bitmap.CompressFormat.WEBP
            }

            FileOutputStream(destFile).use { out ->
                scaled.compress(format, 80, out)
            }

            if (scaled !== original) scaled.recycle()
            original.recycle()

            destFile
        }
}
