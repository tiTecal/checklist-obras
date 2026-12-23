package com.tecal.engenhariaapp.data.repository

import android.content.Context
import android.util.Base64
import android.util.JsonWriter
import com.tecal.engenhariaapp.data.local.*
import com.tecal.engenhariaapp.data.remote.RetrofitClient
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.RequestBody
import okio.BufferedSink
import java.io.File
import java.io.FileInputStream
import java.io.OutputStreamWriter

class MasterDataRepository(context: Context) {
    private val appContext = context.applicationContext
    private val db = AppDatabase.getInstance(appContext)
    private val catalogoDao = db.catalogoDao()
    private val vistoriaDao = db.vistoriaDao()
    private val api = RetrofitClient.getService(appContext)

    suspend fun syncMetadata() {
        val contratos = api.getContratos().map {
            LocalContrato(
                id = it.id,
                numeroContrato = it.numeroContrato,
                razaoSocial = it.razaoSocial,
                cnpj = it.cnpj,
                latitude = it.latitude,
                longitude = it.longitude,
                raioMetros = it.raioMetros,
                ativo = it.ativo
            )
        }

        val obrasDto = api.getObras()
        val obras = obrasDto.map {
            LocalObra(
                id = it.id,
                codigo = it.codigo,
                nome = it.nome,
                filialId = it.filialId,
                contratoId = it.contratoId,
                localizacao = it.localizacao,
                versao = it.versao,
                ativo = it.ativo
            )
        }
        val etapas = obrasDto.flatMap { obra ->
            obra.etapas.map { e ->
                LocalEtapaObra(
                    id = e.id,
                    obraId = e.obraId,
                    nome = e.nome,
                    ordem = e.ordem,
                    modeloChecklistId = e.modeloChecklistId,
                    ativo = e.ativo
                )
            }
        }
        val obraTermos = obrasDto.flatMap { obra ->
            obra.termos.map { t -> LocalObraTermoCrossRef(obraId = obra.id, termoId = t.termoId) }
        }
        val obraQualificacoes = obrasDto.flatMap { obra ->
            obra.qualificacoes.map { q -> LocalObraQualificacaoCrossRef(obraId = obra.id, qualificacaoId = q.qualificacaoId) }
        }

        val modelosDto = api.getModelos()
        val modelos = modelosDto.map {
            LocalModeloChecklist(id = it.id, nome = it.nome, versao = it.versao, ativo = it.ativo)
        }
        val modeloItens = modelosDto.flatMap { m ->
            m.itens.map { mi ->
                LocalModeloItem(modeloId = mi.modeloId, itemId = mi.itemId, ordem = mi.ordem, obrigatorio = mi.obrigatorio)
            }
        }

        val categorias = api.getCategorias().map { LocalCategoria(id = it.id, nome = it.nome) }
        val itens = api.getItens().map {
            LocalItemChecklist(
                id = it.id,
                categoriaId = it.categoriaId,
                titulo = it.titulo,
                tipoResposta = it.tipoResposta,
                precisaImagem = it.precisaImagem,
                opcoesCustomizadas = it.opcoesCustomizadas
            )
        }
        val termos = api.getTermos().map {
            LocalTermoSeguranca(id = it.id, titulo = it.titulo, conteudo = it.conteudo)
        }

        catalogoDao.atualizarCatalogoAtomico(
            contratos = contratos,
            obras = obras,
            etapas = etapas,
            modelos = modelos,
            categorias = categorias,
            itens = itens,
            modeloItens = modeloItens,
            termos = termos,
            obraTermos = obraTermos,
            obraQualificacoes = obraQualificacoes
        )
    }

    suspend fun uploadVistoria(localId: Long) {
        val vistoria = vistoriaDao.getVistoriaById(localId) ?: return
        val respostas = vistoriaDao.getRespostas(localId)
        val imagens = vistoriaDao.getImagens(localId)

        val body = buildStreamingVistoriaRequestBody(vistoria, respostas, imagens)
        api.uploadVistoria(body)
        vistoriaDao.updateSyncStatus(localId, "SYNCED")
<<<<<<< HEAD
        imagens.forEach { img -> runCatching { File(img.filePath).delete() } }
    }

    suspend fun syncAllPending() {
        val pendentes = vistoriaDao.getPendingVistorias()
        for (v in pendentes) {
            runCatching { uploadVistoria(v.localId) }
        }
=======
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
    }

    private fun buildStreamingVistoriaRequestBody(
        vistoria: LocalVistoria,
        respostas: List<LocalResposta>,
        imagens: List<LocalVistoriaImagem>
    ): RequestBody {
        return object : RequestBody() {
            override fun contentType() = "application/json; charset=utf-8".toMediaType()

            override fun writeTo(sink: BufferedSink) {
                val writer = JsonWriter(OutputStreamWriter(sink.outputStream(), Charsets.UTF_8))
                writer.beginObject()
                writer.name("uuid").value(vistoria.uuid)
                writer.name("obra_id").value(vistoria.obraId)
                writer.name("etapa_id").value(vistoria.etapaId)
                if (vistoria.medicaoRef != null) writer.name("medicao_ref").value(vistoria.medicaoRef)
                writer.name("modelo_checklist_id").value(vistoria.modeloChecklistId)
                writer.name("status").value(vistoria.status)
                if (vistoria.motivoRecusa != null) writer.name("motivo_recusa").value(vistoria.motivoRecusa)
                if (vistoria.latitude != null) writer.name("latitude").value(vistoria.latitude)
                if (vistoria.longitude != null) writer.name("longitude").value(vistoria.longitude)
                if (vistoria.distanciaContratoMetros != null) {
                    writer.name("distancia_contrato_metros").value(vistoria.distanciaContratoMetros)
                }
                writer.name("fora_perimetro").value(vistoria.foraPerimetro)
                writer.name("data_vistoria").value(vistoria.dataVistoriaIso)

                writer.name("respostas").beginArray()
                for (r in respostas) {
                    writer.beginObject()
                    writer.name("item_id").value(r.itemId)
                    writer.name("resposta").value(r.resposta)
                    if (r.observacao != null) writer.name("observacao").value(r.observacao)
                    writer.endObject()
                }
                writer.endArray()

                writer.name("imagens").beginArray()
                for (img in imagens) {
                    val file = File(img.filePath)
                    if (!file.exists()) continue
                    writer.beginObject()
                    if (img.itemId != null) writer.name("item_id").value(img.itemId)
                    writer.name("type").value("image/webp")
                    if (img.descricao != null) writer.name("descricao").value(img.descricao)
                    writer.name("base64").value(encodeFileToBase64Safe(file))
                    writer.endObject()
                }
                writer.endArray()

                writer.endObject()
                writer.flush()
            }
        }
    }

    private fun encodeFileToBase64Safe(file: File): String {
        val sb = StringBuilder()
        val buffer = ByteArray(3 * 1024) // Múltiplo de 3 para chunks Base64 sem padding intermediário
        FileInputStream(file).use { input ->
            var read: Int
            while (input.read(buffer).also { read = it } != -1) {
                sb.append(Base64.encodeToString(buffer, 0, read, Base64.NO_WRAP))
            }
        }
        return sb.toString()
    }
}
