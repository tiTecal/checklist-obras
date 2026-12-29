package com.tecal.engenhariaapp.data.repository

import android.content.Context
import android.util.Base64
import com.tecal.engenhariaapp.data.local.*
import com.tecal.engenhariaapp.data.remote.ApiService
import com.tecal.engenhariaapp.data.remote.NetworkErrorMapper
import com.tecal.engenhariaapp.data.remote.RetrofitClient
import com.tecal.engenhariaapp.domain.model.SyncProgressState
import kotlinx.serialization.json.*
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.RequestBody.Companion.toRequestBody
import java.io.File
import java.io.FileInputStream

class MasterDataRepository(context: Context) {
    private val appContext = context.applicationContext
    private val db = AppDatabase.getInstance(appContext)
    private val catalogoDao = db.catalogoDao()
    private val vistoriaDao = db.vistoriaDao()
    private val preferences = AppPreferences(appContext)

    private fun api(): ApiService = RetrofitClient.getService(appContext)

    suspend fun syncMetadata() {
        val service = api()
        val contratos = service.getContratos().map { c ->
            LocalContrato(
                id = c.id,
                numeroContrato = c.numeroContrato,
                razaoSocial = c.razaoSocial ?: c.descricao ?: "",
                cnpj = c.cnpj ?: "",
                latitude = c.latitude,
                longitude = c.longitude,
                raioMetros = c.raioMetros ?: c.raioToleranciaMetros?.toInt() ?: 200,
                ativo = c.ativo
            )
        }

        val obrasRemote = service.getObras()
        val obras = obrasRemote.map { o ->
            LocalObra(
                id = o.id,
                codigo = o.codigo,
                nome = o.nome,
                filialId = 1,
                contratoId = o.contratoId,
                localizacao = o.localizacao,
                versao = 1,
                ativo = o.ativo
            )
        }

        val modelos = service.getModelos().map { m ->
            LocalModeloChecklist(
                id = m.id,
                nome = m.nome,
                versao = 1,
                ativo = true
            )
        }

        val categorias = service.getCategorias().map { cat ->
            LocalCategoria(
                id = cat.id,
                nome = cat.nome
            )
        }

        val itens = service.getItens().map { itm ->
            LocalItemChecklist(
                id = itm.id,
                categoriaId = itm.categoriaId,
                titulo = itm.titulo,
                tipoResposta = itm.tipoResposta,
                precisaImagem = itm.precisaImagem,
                opcoesCustomizadas = itm.opcoesCustomizadas
            )
        }

        val termos = service.getTermos().map { t ->
            LocalTermoSeguranca(
                id = t.id,
                titulo = t.titulo,
                conteudo = t.conteudo
            )
        }

        val obraTermos = mutableListOf<LocalObraTermoCrossRef>()
        val obraQualificacoes = mutableListOf<LocalObraQualificacaoCrossRef>()
        val modeloItens = mutableListOf<LocalModeloItem>()

        val primeiroModeloId = modelos.firstOrNull()?.id ?: 1
        val etapas = obras.map { o ->
            LocalEtapaObra(
                id = o.id * 100 + 1,
                obraId = o.id,
                nome = "Vistoria Geral",
                ordem = 1,
                modeloChecklistId = primeiroModeloId,
                ativo = true
            )
        }

        for (o in obrasRemote) {
            o.termosSegurancaIds.forEach { termoId ->
                obraTermos.add(LocalObraTermoCrossRef(obraId = o.id, termoId = termoId))
            }
            o.qualificacoesExigidasIds.forEach { qualId ->
                obraQualificacoes.add(LocalObraQualificacaoCrossRef(obraId = o.id, qualificacaoId = qualId))
            }
        }

        for (item in itens) {
            modeloItens.add(
                LocalModeloItem(
                    modeloId = primeiroModeloId,
                    itemId = item.id,
                    ordem = item.id,
                    obrigatorio = true
                )
            )
        }

        val finalContratos = if (TestSeedData.isEnabled()) {
            (contratos + TestSeedData.contratos).distinctBy { it.id }
        } else contratos
        val finalObras = if (TestSeedData.isEnabled()) {
            (obras + TestSeedData.obras).distinctBy { it.id }
        } else obras
        val finalEtapas = if (TestSeedData.isEnabled()) {
            (etapas + TestSeedData.etapas).distinctBy { it.id }
        } else etapas
        val finalModelos = if (TestSeedData.isEnabled()) {
            (modelos + TestSeedData.modelo).distinctBy { it.id }
        } else modelos
        val finalCategorias = if (TestSeedData.isEnabled()) {
            (categorias + TestSeedData.categoria).distinctBy { it.id }
        } else categorias
        val finalItens = if (TestSeedData.isEnabled()) {
            (itens + TestSeedData.itens).distinctBy { it.id }
        } else itens
        val finalModeloItens = if (TestSeedData.isEnabled()) {
            (modeloItens + TestSeedData.modeloItens).distinctBy { it.modeloId to it.itemId }
        } else modeloItens

        catalogoDao.atualizarCatalogoAtomico(
            contratos = finalContratos,
            obras = finalObras,
            etapas = finalEtapas,
            modelos = finalModelos,
            categorias = finalCategorias,
            itens = finalItens,
            modeloItens = finalModeloItens,
            termos = termos,
            obraTermos = obraTermos,
            obraQualificacoes = obraQualificacoes
        )
        preferences.recordSyncNow()
    }

    suspend fun ensureTestSeedIfEmpty() {
        if (!TestSeedData.isEnabled()) return
        if (catalogoDao.getAllObrasCount() > 0) return
        catalogoDao.atualizarCatalogoAtomico(
            contratos = TestSeedData.contratos,
            obras = TestSeedData.obras,
            etapas = TestSeedData.etapas,
            modelos = listOf(TestSeedData.modelo),
            categorias = listOf(TestSeedData.categoria),
            itens = TestSeedData.itens,
            modeloItens = TestSeedData.modeloItens,
            termos = emptyList(),
            obraTermos = emptyList(),
            obraQualificacoes = emptyList()
        )
    }

    suspend fun uploadVistoria(localId: Long) {
        val vistoria = vistoriaDao.getVistoriaById(localId) ?: return
        val respostas = vistoriaDao.getRespostas(localId)
        val imagens = vistoriaDao.getImagens(localId)

        val jsonBody = buildJsonVistoria(vistoria, respostas, imagens)
        val body = jsonBody.toString().toRequestBody("application/json; charset=utf-8".toMediaType())
        try {
            api().uploadVistoria(body)
            vistoriaDao.updateSyncStatus(localId, "SYNCED")
            imagens.forEach { img -> runCatching { File(img.filePath).delete() } }
        } catch (err: Throwable) {
            vistoriaDao.updateSyncStatus(localId, "ERROR")
            throw err
        }
    }

    suspend fun syncAllPending() {
        syncAllPendingWithProgress {}
    }

    suspend fun syncAllPendingWithProgress(
        onProgress: (SyncProgressState) -> Unit
    ): SyncProgressState {
        val pendentes = vistoriaDao.getPendingVistorias()
        if (pendentes.isEmpty()) {
            val done = SyncProgressState(isSyncing = false)
            onProgress(done)
            return done
        }

        var synced = 0
        var failed = 0
        var lastError: String? = null
        val baseUrl = preferences.getCurrentBaseUrl()

        pendentes.forEachIndexed { index, v ->
            onProgress(
                SyncProgressState(
                    isSyncing = true,
                    totalItems = pendentes.size,
                    processedItems = index,
                    syncedItems = synced,
                    failedItems = failed,
                    lastError = lastError,
                    currentItemLabel = "Vistoria #${v.localId}"
                )
            )
            runCatching { uploadVistoria(v.localId) }
                .onSuccess { synced++ }
                .onFailure { err ->
                    failed++
                    lastError = NetworkErrorMapper.toUserMessage(err, baseUrl)
                }
        }

        if (synced > 0) {
            preferences.recordSyncNow()
        }

        val finalState = SyncProgressState(
            isSyncing = false,
            totalItems = pendentes.size,
            processedItems = pendentes.size,
            syncedItems = synced,
            failedItems = failed,
            lastError = lastError,
            currentItemLabel = null
        )
        onProgress(finalState)
        return finalState
    }

    private fun buildJsonVistoria(
        vistoria: LocalVistoria,
        respostas: List<LocalResposta>,
        imagens: List<LocalVistoriaImagem>
    ): JsonObject {
        return buildJsonObject {
            put("uuid", vistoria.uuid)
            put("obra_id", vistoria.obraId)
            put("etapa_id", vistoria.etapaId)
            if (vistoria.medicaoRef != null) put("medicao_ref", vistoria.medicaoRef)
            put("modelo_checklist_id", vistoria.modeloChecklistId)
            put("status", vistoria.status)
            if (vistoria.motivoRecusa != null) put("motivo_recusa", vistoria.motivoRecusa)
            if (vistoria.latitude != null) put("latitude", vistoria.latitude)
            if (vistoria.longitude != null) put("longitude", vistoria.longitude)
            if (vistoria.distanciaContratoMetros != null) put("distancia_contrato_metros", vistoria.distanciaContratoMetros)
            put("fora_perimetro", vistoria.foraPerimetro)
            put("data_vistoria", vistoria.dataVistoriaIso)

            put("respostas", buildJsonArray {
                for (r in respostas) {
                    add(buildJsonObject {
                        put("item_id", r.itemId)
                        put("resposta", r.resposta)
                        if (r.observacao != null) put("observacao", r.observacao)
                    })
                }
            })

            put("imagens", buildJsonArray {
                for (img in imagens) {
                    val file = File(img.filePath)
                    if (!file.exists()) continue
                    add(buildJsonObject {
                        if (img.itemId != null) put("item_id", img.itemId)
                        put("type", "image/webp")
                        if (img.descricao != null) put("descricao", img.descricao)
                        put("base64", encodeFileToBase64Safe(file))
                    })
                }
            })
        }
    }

    private fun encodeFileToBase64Safe(file: File): String {
        val sb = StringBuilder()
        val buffer = ByteArray(3 * 1024)
        FileInputStream(file).use { input ->
            var read: Int
            while (input.read(buffer).also { read = it } != -1) {
                sb.append(Base64.encodeToString(buffer, 0, read, Base64.NO_WRAP))
            }
        }
        return sb.toString()
    }
}
