package com.tecal.engenhariaapp.worker

import android.content.Context
import androidx.work.*
import com.tecal.engenhariaapp.data.repository.MasterDataRepository
import java.util.concurrent.TimeUnit

class SyncWorker(
    appContext: Context,
    params: WorkerParameters
) : CoroutineWorker(appContext, params) {

    override suspend fun doWork(): Result {
        val localId = inputData.getLong(KEY_VISTORIA_LOCAL_ID, -1L)
        if (localId <= 0L) return Result.failure()

        return try {
            MasterDataRepository(applicationContext).uploadVistoria(localId)
            Result.success()
        } catch (_: Exception) {
            Result.retry()
        }
    }

    companion object {
        private const val KEY_VISTORIA_LOCAL_ID = "vistoria_local_id"

        fun enqueue(context: Context, vistoriaLocalId: Long) {
            val constraints = Constraints.Builder()
                .setRequiredNetworkType(NetworkType.CONNECTED)
                .build()

            val request = OneTimeWorkRequestBuilder<SyncWorker>()
                .setConstraints(constraints)
                .setBackoffCriteria(BackoffPolicy.EXPONENTIAL, 30, TimeUnit.SECONDS)
                .setInputData(workDataOf(KEY_VISTORIA_LOCAL_ID to vistoriaLocalId))
                .build()

            WorkManager.getInstance(context.applicationContext)
                .enqueueUniqueWork(
                    "sync_vistoria_$vistoriaLocalId",
                    ExistingWorkPolicy.KEEP,
                    request
                )
        }
    }
}
