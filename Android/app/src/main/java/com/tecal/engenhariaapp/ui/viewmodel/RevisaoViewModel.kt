package com.tecal.engenhariaapp.ui.viewmodel

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.tecal.engenhariaapp.data.remote.RetrofitClient
import com.tecal.engenhariaapp.data.remote.UpdateVistoriaStatusRequest
import com.tecal.engenhariaapp.data.remote.VistoriaDetalhadaDto
import com.tecal.engenhariaapp.data.remote.VistoriaResumoDto
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

data class RevisaoUiState(
    val vistorias: List<VistoriaResumoDto> = emptyList(),
    val selectedDetail: VistoriaDetalhadaDto? = null,
    val loading: Boolean = false,
    val message: String? = null
)

class RevisaoViewModel(application: Application) : AndroidViewModel(application) {
    private val api = RetrofitClient.getService(application)

    private val _state = MutableStateFlow(RevisaoUiState())
    val state: StateFlow<RevisaoUiState> = _state.asStateFlow()

    fun carregar(statusFilter: String? = null) {
        viewModelScope.launch {
            _state.value = _state.value.copy(loading = true, message = null)
            runCatching {
                api.getVistorias(statusFilter)
            }.onSuccess { lista ->
                _state.value = _state.value.copy(vistorias = lista, loading = false)
            }.onFailure { err ->
                _state.value = _state.value.copy(loading = false, message = err.message)
            }
        }
    }

    fun abrirDetalhe(vistoriaId: Int) {
        viewModelScope.launch {
            _state.value = _state.value.copy(loading = true)
            runCatching {
                api.getVistoriaById(vistoriaId)
            }.onSuccess { detail ->
                _state.value = _state.value.copy(selectedDetail = detail, loading = false)
            }.onFailure { err ->
                _state.value = _state.value.copy(loading = false, message = err.message)
            }
        }
    }

    fun fecharDetalhe() {
        _state.value = _state.value.copy(selectedDetail = null)
    }

    fun atualizarStatus(vistoriaId: Int, status: String, motivoReprovacao: String? = null) {
        viewModelScope.launch {
            runCatching {
                api.updateVistoriaStatus(
                    vistoriaId,
                    UpdateVistoriaStatusRequest(status = status, motivoReprovacao = motivoReprovacao)
                )
            }.onSuccess {
                _state.value = _state.value.copy(
                    selectedDetail = null,
                    message = "Vistoria marcada como $status."
                )
                carregar()
            }.onFailure { err ->
                _state.value = _state.value.copy(message = err.message ?: "Erro ao atualizar.")
            }
        }
    }
}
