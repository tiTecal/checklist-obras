package com.tecal.engenhariaapp.data.local

import android.content.Context
import android.content.SharedPreferences
import com.tecal.engenhariaapp.BuildConfig
import com.tecal.engenhariaapp.domain.model.ThemeMode
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow

/**
 * Armazena preferências não sensíveis de UI e configuração técnica do servidor.
 */
class AppPreferences(context: Context) {
    private val prefs: SharedPreferences = context.applicationContext.getSharedPreferences(
        PREFS_NAME,
        Context.MODE_PRIVATE
    )

    private val _themeMode = MutableStateFlow(ThemeMode.fromKey(prefs.getString(KEY_THEME_MODE, null)))
    val themeMode: StateFlow<ThemeMode> = _themeMode.asStateFlow()

    private val _baseUrl = MutableStateFlow(loadNormalizedBaseUrl())
    val baseUrl: StateFlow<String> = _baseUrl.asStateFlow()

    private val _lastSyncEpochMs = MutableStateFlow(prefs.getLong(KEY_LAST_SYNC_MS, 0L).takeIf { it > 0L })
    val lastSyncEpochMs: StateFlow<Long?> = _lastSyncEpochMs.asStateFlow()

    fun setThemeMode(mode: ThemeMode) {
        prefs.edit().putString(KEY_THEME_MODE, mode.key).apply()
        _themeMode.value = mode
    }

    fun setBaseUrl(rawUrl: String): String {
        val normalized = normalizeBaseUrl(rawUrl)
        prefs.edit().putString(KEY_BASE_URL, normalized).apply()
        _baseUrl.value = normalized
        return normalized
    }

    fun resetBaseUrl(): String {
        prefs.edit().remove(KEY_BASE_URL).apply()
        val defaultUrl = normalizeBaseUrl(BuildConfig.API_BASE_URL)
        _baseUrl.value = defaultUrl
        return defaultUrl
    }

    fun recordSyncNow(epochMs: Long = System.currentTimeMillis()) {
        prefs.edit().putLong(KEY_LAST_SYNC_MS, epochMs).apply()
        _lastSyncEpochMs.value = epochMs
    }

    fun getCurrentBaseUrl(): String = _baseUrl.value

    private fun loadNormalizedBaseUrl(): String {
        val stored = prefs.getString(KEY_BASE_URL, null)
        return normalizeBaseUrl(stored ?: BuildConfig.API_BASE_URL)
    }

    companion object {
        private const val PREFS_NAME = "tecal_app_preferences"
        private const val KEY_THEME_MODE = "theme_mode"
        private const val KEY_BASE_URL = "api_base_url"
        private const val KEY_LAST_SYNC_MS = "last_sync_epoch_ms"

        fun normalizeBaseUrl(input: String): String {
            var url = input.trim()
            if (url.isEmpty()) return BuildConfig.API_BASE_URL
            if (!url.startsWith("http://") && !url.startsWith("https://")) {
                url = "http://$url"
            }
            if (!url.endsWith("/")) {
                url = "$url/"
            }
            return url
        }
    }
}
