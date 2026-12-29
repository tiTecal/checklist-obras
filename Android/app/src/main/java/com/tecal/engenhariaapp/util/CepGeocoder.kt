package com.tecal.engenhariaapp.util

import android.content.Context
import android.location.Location
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import kotlinx.serialization.Serializable
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json
import okhttp3.OkHttpClient
import okhttp3.Request
import java.net.URLEncoder
import java.util.concurrent.TimeUnit
import kotlin.math.roundToInt

@Serializable
data class CepGeoResult(
    val cep: String,
    val endereco: String,
    val latitude: Double,
    val longitude: Double,
    val fromCache: Boolean = false
)

enum class CepValidationStatus {
    COMPATIBLE,
    DIVERGENT,
    UNAVAILABLE
}

data class CepDistanceCheck(
    val status: CepValidationStatus,
    val cep: String?,
    val endereco: String?,
    val distanciaMetros: Double?,
    val message: String
)

/**
 * Resolve CEP para coordenadas geográficas (ViaCEP + Nominatim) com cache local em SharedPreferences.
 */
object CepGeocoder {
    private const val PREFS_NAME = "tecal_cep_geo_cache"
    private val json = Json { ignoreUnknownKeys = true }
    private val client = OkHttpClient.Builder()
        .connectTimeout(6, TimeUnit.SECONDS)
        .readTimeout(6, TimeUnit.SECONDS)
        .build()

    fun extractCep(text: String?): String? {
        if (text.isNullOrBlank()) return null
        val digits = Regex("\\d{5}-?\\d{3}").find(text)?.value?.replace("-", "") ?: return null
        return if (digits.length == 8) digits else null
    }

    fun formatCep(digits: String): String {
        val clean = digits.filter { it.isDigit() }.take(8)
        return if (clean.length == 8) "${clean.substring(0, 5)}-${clean.substring(5)}" else clean
    }

    suspend fun resolveCep(context: Context, rawCep: String): CepGeoResult? = withContext(Dispatchers.IO) {
        val cleanCep = rawCep.filter { it.isDigit() }
        if (cleanCep.length != 8) return@withContext null

        val prefs = context.applicationContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        prefs.getString(cleanCep, null)?.let { cachedJson ->
            runCatching { json.decodeFromString<CepGeoResult>(cachedJson).copy(fromCache = true) }
                .getOrNull()
                ?.let { return@withContext it }
        }

        // 1. Consulta ViaCEP para obter logradouro, bairro, cidade e UF
        val viaCepReq = Request.Builder()
            .url("https://viacep.com.br/ws/$cleanCep/json/")
            .get()
            .build()

        val addressText = runCatching {
            client.newCall(viaCepReq).execute().use { res ->
                if (!res.isSuccessful) return@use null
                val body = res.body?.string() ?: return@use null
                val obj = json.parseToJsonElement(body) as? kotlinx.serialization.json.JsonObject ?: return@use null
                if (obj["erro"]?.toString()?.contains("true") == true) return@use null
                val logradouro = obj["logradouro"]?.let { (it as? kotlinx.serialization.json.JsonPrimitive)?.content } ?: ""
                val localidade = obj["localidade"]?.let { (it as? kotlinx.serialization.json.JsonPrimitive)?.content } ?: ""
                val uf = obj["uf"]?.let { (it as? kotlinx.serialization.json.JsonPrimitive)?.content } ?: ""
                listOf(logradouro, localidade, uf, "Brasil").filter { it.isNotBlank() }.joinToString(", ")
            }
        }.getOrNull() ?: return@withContext null

        // 2. Geocodifica o endereço via Nominatim
        val encoded = URLEncoder.encode(addressText, "UTF-8")
        val nomReq = Request.Builder()
            .url("https://nominatim.openstreetmap.org/search?format=json&limit=1&q=$encoded")
            .header("User-Agent", "TecalEngenhariaApp/1.0")
            .get()
            .build()

        val coords = runCatching {
            client.newCall(nomReq).execute().use { res ->
                if (!res.isSuccessful) return@use null
                val body = res.body?.string() ?: return@use null
                val arr = json.parseToJsonElement(body) as? kotlinx.serialization.json.JsonArray ?: return@use null
                val first = arr.firstOrNull() as? kotlinx.serialization.json.JsonObject ?: return@use null
                val lat = (first["lat"] as? kotlinx.serialization.json.JsonPrimitive)?.content?.toDoubleOrNull()
                val lon = (first["lon"] as? kotlinx.serialization.json.JsonPrimitive)?.content?.toDoubleOrNull()
                if (lat != null && lon != null) lat to lon else null
            }
        }.getOrNull() ?: return@withContext null

        val result = CepGeoResult(
            cep = formatCep(cleanCep),
            endereco = addressText,
            latitude = coords.first,
            longitude = coords.second,
            fromCache = false
        )
        prefs.edit().putString(cleanCep, json.encodeToString(result)).apply()
        result
    }

    fun evaluateDistance(
        deviceLat: Double?,
        deviceLon: Double?,
        cepGeo: CepGeoResult?,
        radiusMeters: Int = 500
    ): CepDistanceCheck {
        if (deviceLat == null || deviceLon == null || cepGeo == null) {
            return CepDistanceCheck(
                status = CepValidationStatus.UNAVAILABLE,
                cep = cepGeo?.cep,
                endereco = cepGeo?.endereco,
                distanciaMetros = null,
                message = "Sem validação (offline ou CEP indisponível)"
            )
        }
        val results = FloatArray(1)
        Location.distanceBetween(deviceLat, deviceLon, cepGeo.latitude, cepGeo.longitude, results)
        val dist = (results[0] * 100.0).roundToInt() / 100.0
        return if (dist <= radiusMeters) {
            CepDistanceCheck(
                status = CepValidationStatus.COMPATIBLE,
                cep = cepGeo.cep,
                endereco = cepGeo.endereco,
                distanciaMetros = dist,
                message = "Dentro do local / Compatível (${dist}m do CEP ${cepGeo.cep})"
            )
        } else {
            CepDistanceCheck(
                status = CepValidationStatus.DIVERGENT,
                cep = cepGeo.cep,
                endereco = cepGeo.endereco,
                distanciaMetros = dist,
                message = "Divergente / Fora do raio esperado (${dist}m do CEP ${cepGeo.cep})"
            )
        }
    }
}
