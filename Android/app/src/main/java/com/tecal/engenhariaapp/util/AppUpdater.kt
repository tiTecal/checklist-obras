package com.tecal.engenhariaapp.util

import android.app.DownloadManager
<<<<<<< HEAD
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.net.Uri
import android.os.Environment
import androidx.core.content.ContextCompat
import androidx.core.content.FileProvider
import com.tecal.engenhariaapp.BuildConfig
import com.tecal.engenhariaapp.data.remote.AppVersionDto
import com.tecal.engenhariaapp.data.remote.RetrofitClient
import java.io.File
=======
import android.content.Context
import android.net.Uri
import android.os.Environment
import com.tecal.engenhariaapp.BuildConfig
import com.tecal.engenhariaapp.data.remote.AppVersionDto
import com.tecal.engenhariaapp.data.remote.RetrofitClient
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd

object AppUpdater {
    suspend fun checkForUpdate(context: Context): AppVersionDto? {
        return runCatching {
            val latest = RetrofitClient.getService(context).getLatestVersion()
            if (latest.versionCode > BuildConfig.VERSION_CODE) latest else null
        }.getOrNull()
    }

    fun startApkDownload(context: Context, apkUrl: String, versionName: String) {
<<<<<<< HEAD
        val appContext = context.applicationContext
        val fileName = "tecal-engenharia-$versionName.apk"
        val destFile = File(appContext.getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS), fileName)
        if (destFile.exists()) destFile.delete()

        val dm = appContext.getSystemService(Context.DOWNLOAD_SERVICE) as DownloadManager
=======
        val dm = context.getSystemService(Context.DOWNLOAD_SERVICE) as DownloadManager
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
        val request = DownloadManager.Request(Uri.parse(apkUrl))
            .setTitle("TECAL Engenharia v$versionName")
            .setDescription("Baixando atualização do aplicativo...")
            .setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED)
<<<<<<< HEAD
            .setDestinationInExternalFilesDir(appContext, Environment.DIRECTORY_DOWNLOADS, fileName)

        val downloadId = dm.enqueue(request)

        val receiver = object : BroadcastReceiver() {
            override fun onReceive(ctx: Context, intent: Intent) {
                val id = intent.getLongExtra(DownloadManager.EXTRA_DOWNLOAD_ID, -1L)
                if (id == downloadId) {
                    runCatching { appContext.unregisterReceiver(this) }
                    installApk(appContext, destFile)
                }
            }
        }

        ContextCompat.registerReceiver(
            appContext,
            receiver,
            IntentFilter(DownloadManager.ACTION_DOWNLOAD_COMPLETE),
            ContextCompat.RECEIVER_NOT_EXPORTED
        )
    }

    private fun installApk(context: Context, file: File) {
        if (!file.exists()) return
        val uri = FileProvider.getUriForFile(context, "${context.packageName}.fileprovider", file)
        val installIntent = Intent(Intent.ACTION_VIEW).apply {
            setDataAndType(uri, "application/vnd.android.package-archive")
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_GRANT_READ_URI_PERMISSION
        }
        runCatching { context.startActivity(installIntent) }
=======
            .setDestinationInExternalFilesDir(
                context,
                Environment.DIRECTORY_DOWNLOADS,
                "tecal-engenharia-$versionName.apk"
            )
        dm.enqueue(request)
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
    }
}
