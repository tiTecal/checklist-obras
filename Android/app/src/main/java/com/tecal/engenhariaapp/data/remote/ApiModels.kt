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
data class LoginQualificacaoDto(
    val id: Int,
    val nome: String? = null
)

@Serializable
data class LoginUserDto(
    val id: Int,
    val nome: String,
    val usuario: String,
    val chapa: String? = null,
    @SerialName("tipo_vinculo") val tipoVinculo: String = "INTERNO",
    @SerialName("contrato_id") val contratoId: Int? = null,
    val admin: Boolean = false,
    val aprovador: Boolean = false,
    val qualificacoes: List<LoginQualificacaoDto> = emptyList()
)

@Serializable
data class LoginResponse(
    val token: String,
    val user: LoginUserDto
)

@Serializable
data class AppVersionDto(
    val versionCode: Int,
    val versionName: String,
    val releaseNotes: String = "",
    val apkUrl: String,
    val mandatory: Boolean = false
)

@Serializable
data class ContratoDto(
    val id: Int,
    @SerialName("numero_contrato") val numeroContrato: String,
    @SerialName("razao_social") val razaoSocial: String,
    val cnpj: String,
    val latitude: Double,
    val longitude: Double,
    @SerialName("raio_metros") val raioMetros: Int = 200,
    val ativo: Boolean = true
)

@Serializable
data class EtapaObraDto(
    val id: Int,
    @SerialName("obra_id") val obraId: Int,
    val nome: String,
    val ordem: Int,
    @SerialName("modelo_checklist_id") val modeloChecklistId: Int,
    val ativo: Boolean = true
)

@Serializable
data class ObraQualificacaoDto(
    @SerialName("qualificacao_id") val qualificacaoId: Int
)

@Serializable
data class ObraTermoDto(
    @SerialName("termo_id") val termoId: Int
)

@Serializable
data class ObraDto(
    val id: Int,
    val codigo: String,
    val nome: String,
    @SerialName("filial_id") val filialId: Int,
    @SerialName("contrato_id") val contratoId: Int,
    val localizacao: String? = null,
    val versao: Int = 1,
    val ativo: Boolean = true,
    val etapas: List<EtapaObraDto> = emptyList(),
    val qualificacoes: List<ObraQualificacaoDto> = emptyList(),
    val termos: List<ObraTermoDto> = emptyList()
)

@Serializable
data class CategoriaDto(
    val id: Int,
    val nome: String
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
    val ordem: Int = 1,
    val obrigatorio: Boolean = true
)

@Serializable
data class ModeloChecklistDto(
    val id: Int,
    val nome: String,
    val versao: Int = 1,
    val ativo: Boolean = true,
    val itens: List<ModeloItemDto> = emptyList()
)

@Serializable
data class TermoSegurancaDto(
    val id: Int,
    val titulo: String,
    val conteudo: String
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
<<<<<<< HEAD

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
=======
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
