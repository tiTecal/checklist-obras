package com.tecal.engenhariaapp.data.local

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "local_contratos")
data class LocalContrato(
    @PrimaryKey val id: Int,
    val numeroContrato: String,
    val razaoSocial: String,
    val cnpj: String,
    val latitude: Double,
    val longitude: Double,
    val raioMetros: Int,
    val ativo: Boolean
)

@Entity(tableName = "local_obras")
data class LocalObra(
    @PrimaryKey val id: Int,
    val codigo: String,
    val nome: String,
    val filialId: Int,
    val contratoId: Int,
    val localizacao: String?,
    val versao: Int,
    val ativo: Boolean
)

@Entity(tableName = "local_etapas_obra")
data class LocalEtapaObra(
    @PrimaryKey val id: Int,
    val obraId: Int,
    val nome: String,
    val ordem: Int,
    val modeloChecklistId: Int,
    val ativo: Boolean
)

@Entity(tableName = "local_modelos_checklist")
data class LocalModeloChecklist(
    @PrimaryKey val id: Int,
    val nome: String,
    val versao: Int,
    val ativo: Boolean
)

@Entity(tableName = "local_categorias")
data class LocalCategoria(
    @PrimaryKey val id: Int,
    val nome: String
)

@Entity(tableName = "local_itens_checklist")
data class LocalItemChecklist(
    @PrimaryKey val id: Int,
    val categoriaId: Int,
    val titulo: String,
    val tipoResposta: String,
    val precisaImagem: Boolean,
    val opcoesCustomizadas: String?
)

@Entity(
    tableName = "local_modelo_itens",
    primaryKeys = ["modeloId", "itemId"]
)
data class LocalModeloItem(
    val modeloId: Int,
    val itemId: Int,
    val ordem: Int,
    val obrigatorio: Boolean
)

@Entity(tableName = "local_termos_seguranca")
data class LocalTermoSeguranca(
    @PrimaryKey val id: Int,
    val titulo: String,
    val conteudo: String
)

@Entity(
    tableName = "local_obra_termo_cross_ref",
    primaryKeys = ["obraId", "termoId"]
)
data class LocalObraTermoCrossRef(
    val obraId: Int,
    val termoId: Int
)

@Entity(
    tableName = "local_obra_qualificacao_cross_ref",
    primaryKeys = ["obraId", "qualificacaoId"]
)
data class LocalObraQualificacaoCrossRef(
    val obraId: Int,
    val qualificacaoId: Int
)

@Entity(tableName = "local_usuarios")
data class LocalUsuario(
    @PrimaryKey val id: Int,
    val nome: String,
    val usuario: String,
    val chapa: String?,
    val tipoVinculo: String,
    val contratoId: Int?,
    val admin: Boolean,
    val aprovador: Boolean
)

@Entity(tableName = "local_vistorias")
data class LocalVistoria(
    @PrimaryKey(autoGenerate = true) val localId: Long = 0,
    val uuid: String,
    val obraId: Int,
    val etapaId: Int,
    val medicaoRef: String?,
    val modeloChecklistId: Int,
    val status: String = "CONCLUIDA",
    val motivoRecusa: String? = null,
    val latitude: Double?,
    val longitude: Double?,
    val distanciaContratoMetros: Double?,
    val foraPerimetro: Boolean,
    val dataVistoriaIso: String,
    val syncStatus: String = "PENDING" // PENDING | SYNCED | ERROR
)

@Entity(tableName = "local_respostas")
data class LocalResposta(
    @PrimaryKey(autoGenerate = true) val id: Long = 0,
    val vistoriaLocalId: Long,
    val itemId: Int,
    val resposta: String,
    val observacao: String? = null
)

@Entity(tableName = "local_vistoria_imagens")
data class LocalVistoriaImagem(
    @PrimaryKey(autoGenerate = true) val id: Long = 0,
    val vistoriaLocalId: Long,
    val itemId: Int?,
    val filePath: String,
    val descricao: String? = null
)
