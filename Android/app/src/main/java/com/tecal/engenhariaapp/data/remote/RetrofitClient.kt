package com.tecal.engenhariaapp.data.remote

import android.content.Context
import com.tecal.engenhariaapp.BuildConfig
import com.tecal.engenhariaapp.data.local.AppPreferences
import com.tecal.engenhariaapp.data.local.SecureSessionManager
import com.tecal.engenhariaapp.domain.model.ApiHealthResult
import com.tecal.engenhariaapp.domain.model.ApiStatus
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import kotlinx.serialization.json.Json
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.logging.HttpLoggingInterceptor
import retrofit2.Retrofit
import retrofit2.converter.kotlinx.serialization.asConverterFactory
import java.util.concurrent.TimeUnit

object RetrofitClient {
    private val json = Json {
        ignoreUnknownKeys = true
        encodeDefaults = true
    }

    @Volatile
    private var apiService: ApiService? = null

    @Volatile
    private var cachedBaseUrl: String? = null

    fun getService(context: Context): ApiService {
        val appContext = context.applicationContext
        val desiredUrl = AppPreferences(appContext).getCurrentBaseUrl()
        val current = apiService
        if (current != null && cachedBaseUrl == desiredUrl) {
            return current
        }
        return synchronized(this) {
            val recheckedUrl = AppPreferences(appContext).getCurrentBaseUrl()
            val recheckedService = apiService
            if (recheckedService != null && cachedBaseUrl == recheckedUrl) {
                recheckedService
            } else {
                buildService(appContext, recheckedUrl).also {
                    apiService = it
                    cachedBaseUrl = recheckedUrl
                }
            }
        }
    }

    fun invalidate() {
        synchronized(this) {
            apiService = null
            cachedBaseUrl = null
        }
    }

    suspend fun checkApiHealth(context: Context): ApiHealthResult = withContext(Dispatchers.IO) {
        val appContext = context.applicationContext
        val baseUrl = AppPreferences(appContext).getCurrentBaseUrl()
        val probeClient = OkHttpClient.Builder()
            .connectTimeout(5, TimeUnit.SECONDS)
            .readTimeout(5, TimeUnit.SECONDS)
            .build()

        val start = System.currentTimeMillis()
        val target = "${baseUrl.trimEnd('/')}/app/version"
        val request = Request.Builder()
            .url(target)
            .header("X-Source", "mobile-health")
            .get()
            .build()

        try {
            probeClient.newCall(request).execute().use { response ->
                val elapsed = System.currentTimeMillis() - start
                if (response.isSuccessful || response.code in 400..499) {
                    ApiHealthResult(
                        status = ApiStatus.ONLINE,
                        latencyMs = elapsed,
                        message = "Conectado (${elapsed}ms)"
                    )
                } else {
                    ApiHealthResult(
                        status = ApiStatus.OFFLINE,
                        latencyMs = elapsed,
                        message = "Servidor respondeu HTTP ${response.code}"
                    )
                }
            }
        } catch (err: Throwable) {
            ApiHealthResult(
                status = ApiStatus.OFFLINE,
                latencyMs = null,
                message = NetworkErrorMapper.toUserMessage(err, baseUrl)
            )
        }
    }

    private fun buildService(appContext: Context, baseUrl: String): ApiService {
        val sessionManager = SecureSessionManager(appContext)
        val logging = HttpLoggingInterceptor().apply {
            level = if (BuildConfig.DEBUG) HttpLoggingInterceptor.Level.BASIC else HttpLoggingInterceptor.Level.NONE
        }

        val client = OkHttpClient.Builder()
            .connectTimeout(20, TimeUnit.SECONDS)
            .readTimeout(45, TimeUnit.SECONDS)
            .writeTimeout(90, TimeUnit.SECONDS)
            .addInterceptor { chain ->
                val token = sessionManager.getToken()
                val reqBuilder = chain.request().newBuilder()
                    .header("X-Source", "mobile")
                    .header("Accept", "application/json")
                if (!token.isNullOrBlank()) {
                    reqBuilder.header("Authorization", "Bearer $token")
                }
                chain.proceed(reqBuilder.build())
            }
            .addInterceptor(logging)
            .build()

        return Retrofit.Builder()
            .baseUrl(baseUrl)
            .client(client)
            .addConverterFactory(json.asConverterFactory("application/json".toMediaType()))
            .build()
            .create(ApiService::class.java)
    }
}
