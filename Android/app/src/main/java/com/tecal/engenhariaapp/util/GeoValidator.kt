package com.tecal.engenhariaapp.util

import android.annotation.SuppressLint
import android.content.Context
import android.location.Location
import androidx.core.location.LocationCompat
import com.google.android.gms.location.LocationServices
import com.google.android.gms.location.Priority
import com.google.android.gms.tasks.CancellationTokenSource
import com.tecal.engenhariaapp.data.local.LocalContrato
import kotlinx.coroutines.suspendCancellableCoroutine
import kotlin.coroutines.resume
import kotlin.math.roundToInt

data class GeoCheckResult(
    val latitude: Double?,
    val longitude: Double?,
    val isFakeGps: Boolean,
    val distanciaMetros: Double?,
    val foraPerimetro: Boolean
)

object GeoValidator {
    @SuppressLint("MissingPermission")
    suspend fun getCurrentLocation(context: Context): Location? {
        val client = LocationServices.getFusedLocationProviderClient(context)
        return suspendCancellableCoroutine { cont ->
            val cts = CancellationTokenSource()
            client.getCurrentLocation(Priority.PRIORITY_HIGH_ACCURACY, cts.token)
                .addOnSuccessListener { location -> cont.resume(location) }
                .addOnFailureListener { cont.resume(null) }
            cont.invokeOnCancellation { cts.cancel() }
        }
    }

    fun evaluateLocation(location: Location?, contrato: LocalContrato?): GeoCheckResult {
        if (location == null) {
            return GeoCheckResult(null, null, false, null, false)
        }

        val isFake = LocationCompat.isMock(location)
        if (contrato == null) {
            return GeoCheckResult(location.latitude, location.longitude, isFake, null, false)
        }

        val results = FloatArray(1)
        Location.distanceBetween(
            location.latitude,
            location.longitude,
            contrato.latitude,
            contrato.longitude,
            results
        )
        val distancia = (results[0] * 100.0).roundToInt() / 100.0
        val foraPerimetro = distancia > contrato.raioMetros

        return GeoCheckResult(
            latitude = location.latitude,
            longitude = location.longitude,
            isFakeGps = isFake,
            distanciaMetros = distancia,
            foraPerimetro = foraPerimetro
        )
    }
}
