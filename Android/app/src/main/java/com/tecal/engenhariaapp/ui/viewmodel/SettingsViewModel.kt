package com.tecal.engenhariaapp.ui.viewmodel

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.tecal.engenhariaapp.data.local.AppPreferences
import com.tecal.engenhariaapp.data.remote.RetrofitClient
import com.tecal.engenhariaapp.domain.model.ApiHealthResult
import com.tecal.engenhariaapp.domain.model.ApiStatus
import com.tecal.engenhariaapp.domain.model.ThemeMode
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

class SettingsViewModel(application: Application) : AndroidViewModel(application) {
    private val preferences = AppPreferences(application)

    val themeMode: StateFlow<ThemeMode> = preferences.themeMode
    val baseUrl: StateFlow<String> = preferences.baseUrl
    val lastSyncEpochMs: StateFlow<Long?> = preferences.lastSyncEpochMs

    private val _apiHealth = MutableStateFlow(
        ApiHealthResult(status = ApiStatus.CHECKING, message = "A verificar ligação...")
    )
    val apiHealth: StateFlow<ApiHealthResult> = _apiHealth.asStateFlow()

    init {
        testApiConnection()
    }

    fun setThemeMode(mode: ThemeMode) {
        preferences.setThemeMode(mode)
    }

    fun updateBaseUrl(rawUrl: String) {
        preferences.setBaseUrl(rawUrl)
        RetrofitClient.invalidate()
        testApiConnection()
    }

    fun resetBaseUrl() {
        preferences.resetBaseUrl()
        RetrofitClient.invalidate()
        testApiConnection()
    }

    fun testApiConnection() {
        viewModelScope.launch {
            _apiHealth.value = ApiHealthResult(
                status = ApiStatus.CHECKING,
                message = "A verificar ligação..."
            )
            _apiHealth.value = RetrofitClient.checkApiHealth(getApplication())
        }
    }
}
