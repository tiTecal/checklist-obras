package com.tecal.engenhariaapp.ui.viewmodel

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.tecal.engenhariaapp.data.local.AppPreferences
import com.tecal.engenhariaapp.data.local.SecureSessionManager
import com.tecal.engenhariaapp.data.local.UserSession
import com.tecal.engenhariaapp.data.remote.LoginRequest
import com.tecal.engenhariaapp.data.remote.NetworkErrorMapper
import com.tecal.engenhariaapp.data.remote.RetrofitClient
import com.tecal.engenhariaapp.data.repository.MasterDataRepository
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

data class AuthUiState(
    val isLoggedIn: Boolean = false,
    val user: UserSession? = null,
    val loading: Boolean = false,
    val syncing: Boolean = false,
    val error: String? = null
)

class AuthViewModel(application: Application) : AndroidViewModel(application) {
    private val sessionManager = SecureSessionManager(application)
    private val preferences = AppPreferences(application)
    private val repository = MasterDataRepository(application)

    private val _state = MutableStateFlow(
        AuthUiState(
            isLoggedIn = sessionManager.getToken() != null && sessionManager.getUser() != null,
            user = sessionManager.getUser()
        )
    )
    val state: StateFlow<AuthUiState> = _state.asStateFlow()

    fun login(identificador: String, senha: String) {
        viewModelScope.launch {
            _state.value = _state.value.copy(loading = true, error = null)
            val baseUrl = preferences.getCurrentBaseUrl()
            runCatching {
                val api = RetrofitClient.getService(getApplication())
                api.login(LoginRequest(identificador = identificador.trim(), senha = senha))
            }.onSuccess { res ->
                val session = UserSession(
                    id = res.user.id,
                    nome = res.user.nome,
                    usuario = res.user.usuario,
                    chapa = res.user.chapa,
                    tipoVinculo = res.user.tipoVinculo,
                    contratoId = res.user.contratoId,
                    admin = res.user.admin,
                    aprovador = res.user.aprovador,
                    qualificacoesIds = res.user.qualificacoes.map { it.id }
                )
                sessionManager.saveSession(res.token, session)
                _state.value = AuthUiState(isLoggedIn = true, user = session, loading = false)
                syncCatalog()
            }.onFailure { err ->
                _state.value = _state.value.copy(
                    loading = false,
                    error = NetworkErrorMapper.toUserMessage(err, baseUrl)
                )
            }
        }
    }

    fun syncCatalog() {
        viewModelScope.launch {
            _state.value = _state.value.copy(syncing = true, error = null)
            val baseUrl = preferences.getCurrentBaseUrl()
            runCatching {
                repository.syncMetadata()
            }.onSuccess {
                _state.value = _state.value.copy(syncing = false)
            }.onFailure { err ->
                _state.value = _state.value.copy(
                    syncing = false,
                    error = "Falha ao sincronizar catálogo: ${NetworkErrorMapper.toUserMessage(err, baseUrl)}"
                )
            }
        }
    }

    fun clearError() {
        _state.value = _state.value.copy(error = null)
    }

    fun logout() {
        sessionManager.clear()
        _state.value = AuthUiState(isLoggedIn = false, user = null)
    }
}
