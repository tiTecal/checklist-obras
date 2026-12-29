package com.tecal.engenhariaapp.ui.viewmodel

import android.app.Application
import android.net.Uri
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.SavedStateHandle
import androidx.lifecycle.viewModelScope
import com.tecal.engenhariaapp.data.local.*
import com.tecal.engenhariaapp.data.remote.NetworkErrorMapper
import com.tecal.engenhariaapp.data.remote.RetrofitClient
import com.tecal.engenhariaapp.data.remote.UnauthorizedAuditRequest
import com.tecal.engenhariaapp.data.repository.MasterDataRepository
import com.tecal.engenhariaapp.domain.model.SyncProgressState
import com.tecal.engenhariaapp.util.CepDistanceCheck
import com.tecal.engenhariaapp.util.CepGeocoder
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
    val cepInput: String = "",
    val checkingCep: Boolean = false,
    val cepCheck: CepDistanceCheck? = null,
    val justificativaForaRaio: String = "",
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
    private val repository = MasterDataRepository(application)

    val obras: StateFlow<List<LocalObra>> = catalogoDao.observeObras()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    val pendentesCount: StateFlow<Int> = vistoriaDao.observePendentesCount()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), 0)

    val vistoriasLocais: StateFlow<List<LocalVistoria>> = vistoriaDao.observeAllVistorias()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    private val _etapas = MutableStateFlow<List<LocalEtapaObra>>(emptyList())
    val etapas: StateFlow<List<LocalEtapaObra>> = _etapas.asStateFlow()

    private val _itens = MutableStateFlow<List<ItemChecklistComObrigatorio>>(emptyList())
    val itens: StateFlow<List<ItemChecklistComObrigatorio>> = _itens.asStateFlow()

    private val _guardState = MutableStateFlow(GuardCheckState())
    val guardState: StateFlow<GuardCheckState> = _guardState.asStateFlow()

    private val _activePhotoJobs = MutableStateFlow(0)
    val activePhotoJobs: StateFlow<Int> = _activePhotoJobs.asStateFlow()

    private val _validationError = MutableStateFlow<String?>(null)
    val validationError: StateFlow<String?> = _validationError.asStateFlow()

    private val _syncProgress = MutableStateFlow(SyncProgressState())
    val syncProgress: StateFlow<SyncProgressState> = _syncProgress.asStateFlow()

    init {
        viewModelScope.launch {
            repository.ensureTestSeedIfEmpty()
        }
    }

    // Isolamento de rascunho por vistoria (obra + etapa)
    private fun currentDraftKey(suffix: String): String {
        val draftId = savedStateHandle.get<String>("active_draft_id") ?: "default"
        return "${draftId}_$suffix"
    }

    private val _activeDraftId = savedStateHandle.getStateFlow("active_draft_id", "default")

    val respostas: StateFlow<Map<Int, String>> = _activeDraftId.flatMapLatest { id ->
        savedStateHandle.getStateFlow<Map<Int, String>>("${id}_respostas", emptyMap())
    }.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyMap())

    val observacoes: StateFlow<Map<Int, String>> = _activeDraftId.flatMapLatest { id ->
        savedStateHandle.getStateFlow<Map<Int, String>>("${id}_observacoes", emptyMap())
    }.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyMap())

    val fotosPorItem: StateFlow<Map<Int, String>> = _activeDraftId.flatMapLatest { id ->
        savedStateHandle.getStateFlow<Map<Int, String>>("${id}_fotos", emptyMap())
    }.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyMap())

    fun selectObra(obra: LocalObra, medicaoRef: String?) {
        savedStateHandle["selected_obra_id"] = obra.id
        savedStateHandle["selected_contrato_id"] = obra.contratoId
        savedStateHandle["selected_obra_localizacao"] = obra.localizacao ?: ""
        savedStateHandle["medicao_ref"] = medicaoRef ?: ""
        _etapas.value = emptyList()
        viewModelScope.launch {
            _etapas.value = catalogoDao.getEtapasPorObra(obra.id)
        }
    }

    fun selectEtapa(etapa: LocalEtapaObra) {
        val obraId = savedStateHandle.get<Int>("selected_obra_id") ?: 0
        val newDraftId = "draft_${obraId}_${etapa.id}"
        savedStateHandle["active_draft_id"] = newDraftId
        savedStateHandle["${newDraftId}_respostas"] = emptyMap<Int, String>()
        savedStateHandle["${newDraftId}_observacoes"] = emptyMap<Int, String>()
        savedStateHandle["${newDraftId}_fotos"] = emptyMap<Int, String>()
        savedStateHandle["selected_etapa_id"] = etapa.id
        savedStateHandle["selected_modelo_id"] = etapa.modeloChecklistId
        _validationError.value = null

        val extractedCep = CepGeocoder.extractCep(savedStateHandle.get<String>("selected_obra_localizacao")) ?: ""
        _guardState.value = GuardCheckState(cepInput = extractedCep)

        viewModelScope.launch {
            _itens.value = catalogoDao.getItensDoModelo(etapa.modeloChecklistId)
        }
    }

    fun syncPendingNow() {
        viewModelScope.launch {
            repository.syncAllPendingWithProgress { progress ->
                _syncProgress.value = progress
            }
        }
    }

    fun syncSinglePending(localId: Long) {
        viewModelScope.launch {
            _syncProgress.value = SyncProgressState(
                isSyncing = true,
                totalItems = 1,
                processedItems = 0,
                currentItemLabel = "Vistoria #$localId"
            )
            val baseUrl = AppPreferences(getApplication()).getCurrentBaseUrl()
            runCatching {
                repository.uploadVistoria(localId)
            }.onSuccess {
                AppPreferences(getApplication()).recordSyncNow()
                _syncProgress.value = SyncProgressState(
                    isSyncing = false,
                    totalItems = 1,
                    processedItems = 1,
                    syncedItems = 1
                )
            }.onFailure { err ->
                _syncProgress.value = SyncProgressState(
                    isSyncing = false,
                    totalItems = 1,
                    processedItems = 1,
                    failedItems = 1,
                    lastError = NetworkErrorMapper.toUserMessage(err, baseUrl)
                )
            }
        }
    }

    fun clearSyncError() {
        _syncProgress.value = _syncProgress.value.copy(lastError = null)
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

            _guardState.value = _guardState.value.copy(
                checking = false,
                geoResult = geo,
                missingQualificacoes = missing,
                termos = termos,
                termosAceitos = termos.isEmpty(),
                error = when {
                    geo.latitude == null -> "Ative o GPS e conceda permissão de localização para continuar."
                    geo.isFakeGps -> "Simulador de localização (Fake GPS) detectado."
                    else -> null
                }
            )
            val cep = _guardState.value.cepInput
            if (cep.filter { it.isDigit() }.length == 8) {
                validateCep()
            } else {
                _guardState.value = _guardState.value.copy(
                    cepCheck = CepGeocoder.evaluateDistance(geo.latitude, geo.longitude, null)
                )
            }
        }
    }

    fun updateCepInput(cep: String) {
        _guardState.value = _guardState.value.copy(cepInput = cep.filter { it.isDigit() }.take(8))
    }

    fun setJustificativaForaRaio(text: String) {
        _guardState.value = _guardState.value.copy(justificativaForaRaio = text)
    }

    fun validateCep() {
        val cep = _guardState.value.cepInput
        val geo = _guardState.value.geoResult
        viewModelScope.launch {
            _guardState.value = _guardState.value.copy(checkingCep = true)
            val cepGeo = CepGeocoder.resolveCep(getApplication(), cep)
            val check = CepGeocoder.evaluateDistance(geo?.latitude, geo?.longitude, cepGeo)
            _guardState.value = _guardState.value.copy(checkingCep = false, cepCheck = check)
        }
    }

    fun clearActiveDraft() {
        savedStateHandle[currentDraftKey("respostas")] = emptyMap<Int, String>()
        savedStateHandle[currentDraftKey("observacoes")] = emptyMap<Int, String>()
        savedStateHandle[currentDraftKey("fotos")] = emptyMap<Int, String>()
        _validationError.value = null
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
        savedStateHandle[currentDraftKey("respostas")] = updated
        _validationError.value = null
    }

    fun setObservacao(itemId: Int, obs: String) {
        val updated = observacoes.value.toMutableMap().apply { put(itemId, obs) }
        savedStateHandle[currentDraftKey("observacoes")] = updated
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
                savedStateHandle[currentDraftKey("fotos")] = updated
                _validationError.value = null
            }.also {
                _activePhotoJobs.value = (_activePhotoJobs.value - 1).coerceAtLeast(0)
            }
        }
    }

    fun salvarVistoria(status: String = "CONCLUIDA", motivoRecusa: String? = null, onDone: () -> Unit) {
        if (_activePhotoJobs.value > 0) return

        if (status == "CONCLUIDA") {
            val missingResp = _itens.value.firstOrNull { it.obrigatorio && respostas.value[it.id].isNullOrBlank() }
            if (missingResp != null) {
                _validationError.value = "Responda o item obrigatório: ${missingResp.titulo}"
                return
            }
            val missingFoto = _itens.value.firstOrNull { it.precisaImagem && fotosPorItem.value[it.id].isNullOrBlank() }
            if (missingFoto != null) {
                _validationError.value = "Anexe a foto obrigatória do item: ${missingFoto.titulo}"
                return
            }
        }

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
            _validationError.value = null
            onDone()
        }
    }
}
