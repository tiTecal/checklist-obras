package com.tecal.engenhariaapp.data.remote

import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable

@Serializable
data class LoginRequest(
    val identificador: String,
    val senha: String,
    val origem: String = "mobile"
)

@Serializable
data class LoginResponse(
    val token: String,
    val user: UserDto
)

@Serializable
data class UserDto(
    val id: Int,
    val nome: String,
    val usuario: String,
    val chapa: String,
    @SerialName("tipo_vinculo") val tipoVinculo: String,
    @SerialName("contrato_id") val contratoId: Int?,
    val admin: Boolean,
    val aprovador: Boolean,
    val qualificacoes: List<QualificacaoDto> = emptyList()
)

@Serializable
data class QualificacaoDto(
    val id: Int,
    val nome: String
)

@Serializable
data class AppVersionDto(
    @SerialName("version_code") val versionCode: Int,
    @SerialName("version_name") val versionName: String,
    @SerialName("apk_url") val apkUrl: String,
    @SerialName("release_notes") val releaseNotes: String,
    val mandatory: Boolean
)

@Serializable
data class ContratoDto(
    val id: Int,
    @SerialName("numero_contrato") val numeroContrato: String,
    @SerialName("razao_social") val razaoSocial: String? = null,
    val descricao: String? = null,
    val cnpj: String? = null,
    val latitude: Double = 0.0,
    val longitude: Double = 0.0,
    @SerialName("raio_metros") val raioMetros: Int? = null,
    @SerialName("raio_tolerancia_metros") val raioToleranciaMetros: Double? = null,
    val ativo: Boolean = true
)

@Serializable
data class ObraDto(
    val id: Int,
    @SerialName("contrato_id") val contratoId: Int,
    val nome: String,
    val codigo: String,
    val localizacao: String? = null,
    val latitude: Double? = null,
    val longitude: Double? = null,
    @SerialName("raio_tolerancia_metros") val raioToleranciaMetros: Double? = null,
    val ativo: Boolean = true,
    @SerialName("qualificacoes_exigidas_ids") val qualificacoesExigidasIds: List<Int> = emptyList(),
    @SerialName("termos_seguranca_ids") val termosSegurancaIds: List<Int> = emptyList()
)

@Serializable
data class EtapaObraDto(
    val id: Int,
    @SerialName("obra_id") val obraId: Int,
    val nome: String,
    val ordem: Int = 1,
    @SerialName("modelo_checklist_id") val modeloChecklistId: Int,
    val ativo: Boolean = true
)

@Serializable
data class ModeloChecklistDto(
    val id: Int,
    val nome: String,
    val descricao: String? = null,
    val versao: Int = 1,
    val ativo: Boolean = true
)

@Serializable
data class CategoriaDto(
    val id: Int,
    val nome: String,
    val ativo: Boolean = true,
    @SerialName("modelo_checklist_id") val modeloChecklistId: Int? = null,
    val ordem: Int = 0
)

@Serializable
data class ItemChecklistDto(
    val id: Int,
    @SerialName("categoria_id") val categoriaId: Int,
    val titulo: String,
    @SerialName("tipo_resposta") val tipoResposta: String,
    @SerialName("precisa_imagem") val precisaImagem: Boolean = false,
    @SerialName("opcoes_customizadas") val opcoesCustomizadas: String? = null
)

@Serializable
data class ModeloItemDto(
    @SerialName("modelo_id") val modeloId: Int,
    @SerialName("item_id") val itemId: Int,
    val ordem: Int = 0,
    val obrigatorio: Boolean = true
)

@Serializable
data class TermoSegurancaDto(
    val id: Int,
    val titulo: String,
    val conteudo: String,
    val versao: String = "1.0",
    val ativo: Boolean = true
)

@Serializable
data class UnauthorizedAuditRequest(
    @SerialName("obra_id") val obraId: Int?,
    val motivo: String,
    @SerialName("tipo_evento") val tipoEvento: String,
    val latitude: Double? = null,
    val longitude: Double? = null
)

@Serializable
data class VistoriaResumoDto(
    val id: Int,
    val uuid: String,
    @SerialName("obra_codigo") val obraCodigo: String,
    @SerialName("medicao_ref") val medicaoRef: String? = null,
    val status: String,
    @SerialName("motivo_recusa") val motivoRecusa: String? = null,
    @SerialName("motivo_reprovacao") val motivoReprovacao: String? = null,
    @SerialName("fora_perimetro") val foraPerimetro: Boolean = false,
    @SerialName("data_vistoria") val dataVistoria: String,
    val obra: ObraResumoRefDto? = null,
    val etapa: EtapaResumoRefDto? = null,
    val usuario: UsuarioResumoRefDto? = null
)

@Serializable
data class ObraResumoRefDto(val nome: String)

@Serializable
data class EtapaResumoRefDto(val nome: String)

@Serializable
data class UsuarioResumoRefDto(val nome: String)

@Serializable
data class UpdateVistoriaStatusRequest(
    val status: String,
    @SerialName("motivo_reprovacao") val motivoReprovacao: String? = null
)

@Serializable
data class UploadVistoriaResponse(
    val idempotency: Boolean = false
)

@Serializable
data class RespostaDetalheDto(
    val id: Int,
    val resposta: String,
    val observacao: String? = null,
    val item: ItemTituloRefDto? = null
)

@Serializable
data class ItemTituloRefDto(val titulo: String)

@Serializable
data class ImagemDetalheDto(
    val id: Int,
    val base64: String,
    val type: String = "image/webp",
    val descricao: String? = null
)

@Serializable
data class VistoriaDetalhadaDto(
    val id: Int,
    val uuid: String,
    @SerialName("obra_codigo") val obraCodigo: String,
    @SerialName("medicao_ref") val medicaoRef: String? = null,
    val status: String,
    @SerialName("motivo_recusa") val motivoRecusa: String? = null,
    @SerialName("motivo_reprovacao") val motivoReprovacao: String? = null,
    val obra: ObraResumoRefDto? = null,
    val etapa: EtapaResumoRefDto? = null,
    val usuario: UsuarioResumoRefDto? = null,
    val respostas: List<RespostaDetalheDto> = emptyList(),
    val imagens: List<ImagemDetalheDto> = emptyList()
)
