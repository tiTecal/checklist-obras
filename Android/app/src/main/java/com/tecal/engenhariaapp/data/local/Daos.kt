package com.tecal.engenhariaapp.data.local

import androidx.room.Dao
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query
import androidx.room.Transaction
import kotlinx.coroutines.flow.Flow

<<<<<<< HEAD
data class ItemChecklistComObrigatorio(
    val id: Int,
    val categoriaId: Int,
    val titulo: String,
    val tipoResposta: String,
    val precisaImagem: Boolean,
    val opcoesCustomizadas: String?,
    val obrigatorio: Boolean
)

=======
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
@Dao
interface CatalogoDao {
    @Query("SELECT * FROM local_contratos WHERE ativo = 1 ORDER BY numeroContrato ASC")
    fun observeContratos(): Flow<List<LocalContrato>>

    @Query("SELECT * FROM local_contratos WHERE id = :contratoId LIMIT 1")
    suspend fun getContratoById(contratoId: Int): LocalContrato?

    @Query("SELECT * FROM local_obras WHERE ativo = 1 ORDER BY nome ASC")
    fun observeObras(): Flow<List<LocalObra>>

    @Query("SELECT * FROM local_obras WHERE id = :obraId LIMIT 1")
    suspend fun getObraById(obraId: Int): LocalObra?

    @Query("SELECT * FROM local_etapas_obra WHERE obraId = :obraId AND ativo = 1 ORDER BY ordem ASC")
    suspend fun getEtapasPorObra(obraId: Int): List<LocalEtapaObra>

    @Query("SELECT * FROM local_termos_seguranca t INNER JOIN local_obra_termo_cross_ref r ON t.id = r.termoId WHERE r.obraId = :obraId")
    suspend fun getTermosPorObra(obraId: Int): List<LocalTermoSeguranca>

    @Query("SELECT qualificacaoId FROM local_obra_qualificacao_cross_ref WHERE obraId = :obraId")
    suspend fun getQualificacoesExigidasPorObra(obraId: Int): List<Int>

    @Query(
        """
<<<<<<< HEAD
        SELECT i.id, i.categoriaId, i.titulo, i.tipoResposta, i.precisaImagem, i.opcoesCustomizadas, mi.obrigatorio
        FROM local_itens_checklist i
=======
        SELECT i.* FROM local_itens_checklist i
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
        INNER JOIN local_modelo_itens mi ON i.id = mi.itemId
        WHERE mi.modeloId = :modeloId
        ORDER BY mi.ordem ASC
        """
    )
<<<<<<< HEAD
    suspend fun getItensDoModelo(modeloId: Int): List<ItemChecklistComObrigatorio>
=======
    suspend fun getItensDoModelo(modeloId: Int): List<LocalItemChecklist>
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd

    @Query("DELETE FROM local_contratos")
    suspend fun clearContratos()

    @Query("DELETE FROM local_obras")
    suspend fun clearObras()

    @Query("DELETE FROM local_etapas_obra")
    suspend fun clearEtapas()

    @Query("DELETE FROM local_modelos_checklist")
    suspend fun clearModelos()

    @Query("DELETE FROM local_categorias")
    suspend fun clearCategorias()

    @Query("DELETE FROM local_itens_checklist")
    suspend fun clearItens()

    @Query("DELETE FROM local_modelo_itens")
    suspend fun clearModeloItens()

    @Query("DELETE FROM local_termos_seguranca")
    suspend fun clearTermos()

    @Query("DELETE FROM local_obra_termo_cross_ref")
    suspend fun clearObraTermos()

    @Query("DELETE FROM local_obra_qualificacao_cross_ref")
    suspend fun clearObraQualificacoes()

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertContratos(items: List<LocalContrato>)

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertObras(items: List<LocalObra>)

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertEtapas(items: List<LocalEtapaObra>)

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertModelos(items: List<LocalModeloChecklist>)

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertCategorias(items: List<LocalCategoria>)

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertItens(items: List<LocalItemChecklist>)

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertModeloItens(items: List<LocalModeloItem>)

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertTermos(items: List<LocalTermoSeguranca>)

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertObraTermos(items: List<LocalObraTermoCrossRef>)

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertObraQualificacoes(items: List<LocalObraQualificacaoCrossRef>)

    @Transaction
    suspend fun atualizarCatalogoAtomico(
        contratos: List<LocalContrato>,
        obras: List<LocalObra>,
        etapas: List<LocalEtapaObra>,
        modelos: List<LocalModeloChecklist>,
        categorias: List<LocalCategoria>,
        itens: List<LocalItemChecklist>,
        modeloItens: List<LocalModeloItem>,
        termos: List<LocalTermoSeguranca>,
        obraTermos: List<LocalObraTermoCrossRef>,
        obraQualificacoes: List<LocalObraQualificacaoCrossRef>
    ) {
        clearObraQualificacoes()
        clearObraTermos()
        clearModeloItens()
        clearEtapas()
        clearObras()
        clearContratos()
        clearModelos()
        clearItens()
        clearCategorias()
        clearTermos()

        insertContratos(contratos)
        insertObras(obras)
        insertEtapas(etapas)
        insertModelos(modelos)
        insertCategorias(categorias)
        insertItens(itens)
        insertModeloItens(modeloItens)
        insertTermos(termos)
        insertObraTermos(obraTermos)
        insertObraQualificacoes(obraQualificacoes)
    }
}

@Dao
interface VistoriaDao {
    @Insert
    suspend fun insertVistoria(vistoria: LocalVistoria): Long

    @Insert
    suspend fun insertRespostas(respostas: List<LocalResposta>)

    @Insert
    suspend fun insertImagens(imagens: List<LocalVistoriaImagem>)

    @Transaction
    suspend fun salvarVistoriaCompleta(
        vistoria: LocalVistoria,
        respostas: List<LocalResposta>,
        imagens: List<LocalVistoriaImagem>
    ): Long {
        val localId = insertVistoria(vistoria)
        if (respostas.isNotEmpty()) {
            insertRespostas(respostas.map { it.copy(vistoriaLocalId = localId) })
        }
        if (imagens.isNotEmpty()) {
            insertImagens(imagens.map { it.copy(vistoriaLocalId = localId) })
        }
        return localId
    }

    @Query("SELECT * FROM local_vistorias WHERE localId = :localId LIMIT 1")
    suspend fun getVistoriaById(localId: Long): LocalVistoria?

    @Query("SELECT * FROM local_respostas WHERE vistoriaLocalId = :localId")
    suspend fun getRespostas(localId: Long): List<LocalResposta>

    @Query("SELECT * FROM local_vistoria_imagens WHERE vistoriaLocalId = :localId")
    suspend fun getImagens(localId: Long): List<LocalVistoriaImagem>

    @Query("SELECT COUNT(*) FROM local_vistorias WHERE syncStatus != 'SYNCED'")
    fun observePendentesCount(): Flow<Int>

<<<<<<< HEAD
    @Query("SELECT * FROM local_vistorias ORDER BY localId DESC")
    fun observeAllVistorias(): Flow<List<LocalVistoria>>

    @Query("SELECT * FROM local_vistorias WHERE syncStatus != 'SYNCED'")
    suspend fun getPendingVistorias(): List<LocalVistoria>

=======
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
    @Query("UPDATE local_vistorias SET syncStatus = :status WHERE localId = :localId")
    suspend fun updateSyncStatus(localId: Long, status: String)
}
