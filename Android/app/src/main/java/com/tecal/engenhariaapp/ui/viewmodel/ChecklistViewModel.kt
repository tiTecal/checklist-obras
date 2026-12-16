package com.tecal.engenhariaapp.ui.viewmodel

import android.app.Application
import android.net.Uri
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.SavedStateHandle
import androidx.lifecycle.viewModelScope
import com.tecal.engenhariaapp.data.local.*
import com.tecal.engenhariaapp.data.remote.RetrofitClient
import com.tecal.engenhariaapp.data.remote.UnauthorizedAuditRequest
import com.tecal.engenhariaapp.util.GeoCheckResult
import com.tecal.engenhariaapp.util.GeoValidator
import com.tecal.engenhariaapp.util.ImageOptimizer
import com.tecal.engenhariaapp.worker.SyncWorker
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.launch
import java.text.SimpleDateFormat
import java.util.*

data class GuardCheckState(
    val checking: Boolean = false,
    val geoResult: GeoCheckResult? = null,
    val missingQualificacoes: List<Int> = emptyList(),
    val termos: List<LocalTermoSeguranca> = emptyList(),
    val termosAceitos: Boolean = false,
    val error: String? = null
)

class ChecklistViewModel(
    application: Application,
    private val savedStateHandle: SavedStateHandle
) : AndroidViewModel(application) {

    private val db = AppDatabase.getInstance(application)
    private val catalogoDao = db.catalogoDao()
    private val vistoriaDao = db.vistoriaDao()
    private val sessionManager = SecureSessionManager(application)
    private val api = RetrofitClient.getService(application)

    val obras: StateFlow<List<LocalObra>> = catalogoDao.observeObras()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    val pendentesCount: StateFlow<Int> = vistoriaDao.observePendentesCount()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), 0)

    private val _etapas = MutableStateFlow<List<LocalEtapaObra>>(emptyList())
    val etapas: StateFlow<List<LocalEtapaObra>> = _etapas.asStateFlow()

    private val _itens = MutableStateFlow<List<LocalItemChecklist>>(emptyList())
    val itens: StateFlow<List<LocalItemChecklist>> = _itens.asStateFlow()

    private val _guardState = MutableStateFlow(GuardCheckState())
    val guardState: StateFlow<GuardCheckState> = _guardState.asStateFlow()

    private val _activePhotoJobs = MutableStateFlow(0)
    val activePhotoJobs: StateFlow<Int> = _activePhotoJobs.asStateFlow()

    // Persistidos em SavedStateHandle para sobreviver a morte de processo com a câmera aberta
    val respostas: StateFlow<Map<Int, String>> =
        savedStateHandle.getStateFlow("form_respostas", emptyMap())

    val observacoes: StateFlow<Map<Int, String>> =
        savedStateHandle.getStateFlow("form_observacoes", emptyMap())

    val fotosPorItem: StateFlow<Map<Int, String>> =
        savedStateHandle.getStateFlow("form_fotos", emptyMap())

    fun selectObra(obra: LocalObra, medicaoRef: String?) {
        savedStateHandle["selected_obra_id"] = obra.id
        savedStateHandle["selected_contrato_id"] = obra.contratoId
        savedStateHandle["medicao_ref"] = medicaoRef ?: ""
        viewModelScope.launch {
            _etapas.value = catalogoDao.getEtapasPorObra(obra.id)
        }
    }

    fun selectEtapa(etapa: LocalEtapaObra) {
        savedStateHandle["selected_etapa_id"] = etapa.id
        savedStateHandle["selected_modelo_id"] = etapa.modeloChecklistId
        viewModelScope.launch {
            _itens.value = catalogoDao.getItensDoModelo(etapa.modeloChecklistId)
        }
    }

    fun runPreChecks() {
        val obraId = savedStateHandle.get<Int>("selected_obra_id") ?: return
        val contratoId = savedStateHandle.get<Int>("selected_contrato_id") ?: return
        viewModelScope.launch {
            _guardState.value = _guardState.value.copy(checking = true, error = null)
            val contrato = catalogoDao.getContratoById(contratoId)
            val location = GeoValidator.getCurrentLocation(getApplication())
            val geo = GeoValidator.evaluateLocation(location, contrato)

            val exigidas = catalogoDao.getQualificacoesExigidasPorObra(obraId)
            val userQuals = sessionManager.getUser()?.qualificacoesIds?.toSet() ?: emptySet()
            val missing = exigidas.filter { !userQuals.contains(it) }
            val termos = catalogoDao.getTermosPorObra(obraId)

            _guardState.value = GuardCheckState(
                checking = false,
                geoResult = geo,
                missingQualificacoes = missing,
                termos = termos,
                termosAceitos = termos.isEmpty(),
                error = when {
                    geo.latitude == null -> "Ative o GPS para continuar."
                    geo.isFakeGps -> "Simulador de localização (Fake GPS) detectado."
                    else -> null
                }
            )
        }
    }

    fun setTermosAceitos(accepted: Boolean) {
        _guardState.value = _guardState.value.copy(termosAceitos = accepted)
    }

    fun registrarDesvioSeguranca(tipoEvento: String, motivo: String) {
        val obraId = savedStateHandle.get<Int>("selected_obra_id")
        val geo = _guardState.value.geoResult
        viewModelScope.launch {
            runCatching {
                api.reportUnauthorized(
                    UnauthorizedAuditRequest(
                        obraId = obraId,
                        motivo = motivo,
                        tipoEvento = tipoEvento,
                        latitude = geo?.latitude,
                        longitude = geo?.longitude
                    )
                )
            }
        }
    }

    fun setResposta(itemId: Int, valor: String) {
        val updated = respostas.value.toMutableMap().apply { put(itemId, valor) }
        savedStateHandle["form_respostas"] = updated
    }

    fun setObservacao(itemId: Int, obs: String) {
        val updated = observacoes.value.toMutableMap().apply { put(itemId, obs) }
        savedStateHandle["form_observacoes"] = updated
    }

    fun processPhoto(itemId: Int, sourceUri: Uri) {
        viewModelScope.launch {
            _activePhotoJobs.value += 1
            runCatching {
                ImageOptimizer.compressToWebP(
                    getApplication(),
                    sourceUri,
                    "img_${itemId}_${System.currentTimeMillis()}"
                )
            }.onSuccess { file ->
                val updated = fotosPorItem.value.toMutableMap().apply { put(itemId, file.absolutePath) }
                savedStateHandle["form_fotos"] = updated
            }.also {
                _activePhotoJobs.value = (_activePhotoJobs.value - 1).coerceAtLeast(0)
            }
        }
    }

    fun salvarVistoria(status: String = "CONCLUIDA", motivoRecusa: String? = null, onDone: () -> Unit) {
        if (_activePhotoJobs.value > 0) return

        val obraId = savedStateHandle.get<Int>("selected_obra_id") ?: return
        val etapaId = savedStateHandle.get<Int>("selected_etapa_id") ?: return
        val modeloId = savedStateHandle.get<Int>("selected_modelo_id") ?: return
        val medicaoRef = savedStateHandle.get<String>("medicao_ref")?.ifBlank { null }
        val geo = _guardState.value.geoResult

        val isoNow = SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss'Z'", Locale.US).apply {
            timeZone = TimeZone.getTimeZone("UTC")
        }.format(Date())

        viewModelScope.launch {
            val vistoria = LocalVistoria(
                uuid = UUID.randomUUID().toString(),
                obraId = obraId,
                etapaId = etapaId,
                medicaoRef = medicaoRef,
                modeloChecklistId = modeloId,
                status = status,
                motivoRecusa = motivoRecusa,
                latitude = geo?.latitude,
                longitude = geo?.longitude,
                distanciaContratoMetros = geo?.distanciaMetros,
                foraPerimetro = geo?.foraPerimetro ?: false,
                dataVistoriaIso = isoNow
            )

            val respostasList = respostas.value.map { (itemId, resp) ->
                LocalResposta(
                    vistoriaLocalId = 0,
                    itemId = itemId,
                    resposta = resp,
                    observacao = observacoes.value[itemId]
                )
            }

            val imagensList = fotosPorItem.value.map { (itemId, path) ->
                LocalVistoriaImagem(
                    vistoriaLocalId = 0,
                    itemId = itemId,
                    filePath = path
                )
            }

            val localId = vistoriaDao.salvarVistoriaCompleta(vistoria, respostasList, imagensList)
            SyncWorker.enqueue(getApplication(), localId)

            savedStateHandle["form_respostas"] = emptyMap<Int, String>()
            savedStateHandle["form_observacoes"] = emptyMap<Int, String>()
            savedStateHandle["form_fotos"] = emptyMap<Int, String>()
            onDone()
        }
    }
}
