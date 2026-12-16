package com.tecal.engenhariaapp.util

import android.app.DownloadManager
import android.content.Context
import android.net.Uri
import android.os.Environment
import com.tecal.engenhariaapp.BuildConfig
import com.tecal.engenhariaapp.data.remote.AppVersionDto
import com.tecal.engenhariaapp.data.remote.RetrofitClient

object AppUpdater {
    suspend fun checkForUpdate(context: Context): AppVersionDto? {
        return runCatching {
            val latest = RetrofitClient.getService(context).getLatestVersion()
            if (latest.versionCode > BuildConfig.VERSION_CODE) latest else null
        }.getOrNull()
    }

    fun startApkDownload(context: Context, apkUrl: String, versionName: String) {
        val dm = context.getSystemService(Context.DOWNLOAD_SERVICE) as DownloadManager
        val request = DownloadManager.Request(Uri.parse(apkUrl))
            .setTitle("TECAL Engenharia v$versionName")
            .setDescription("Baixando atualização do aplicativo...")
            .setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED)
            .setDestinationInExternalFilesDir(
                context,
                Environment.DIRECTORY_DOWNLOADS,
                "tecal-engenharia-$versionName.apk"
            )
        dm.enqueue(request)
    }
}
