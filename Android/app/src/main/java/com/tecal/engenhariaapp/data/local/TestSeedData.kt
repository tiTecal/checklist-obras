package com.tecal.engenhariaapp.data.local

import com.tecal.engenhariaapp.BuildConfig

/**
 * Dados de teste controlados (ativos apenas em builds DEBUG).
 * Para desativar em desenvolvimento, defina ENABLE_TEST_SEED = false.
 */
object TestSeedData {
    const val ENABLE_TEST_SEED = true

    fun isEnabled(): Boolean = BuildConfig.DEBUG && ENABLE_TEST_SEED

    val contratos: List<LocalContrato> = listOf(
        LocalContrato(
            id = 901,
            numeroContrato = "CIF-2026-RJ-077",
            razaoSocial = "TECAL Engenharia • Matriz Rio Comprido",
            cnpj = "12.345.678/0001-90",
            latitude = -22.9250,
            longitude = -43.2076,
            raioMetros = 250,
            ativo = true
        ),
        LocalContrato(
            id = 902,
            numeroContrato = "CIF-2026-SP-100",
            razaoSocial = "TECAL Engenharia • Unidade Paulista",
            cnpj = "12.345.678/0002-71",
            latitude = -23.5649,
            longitude = -46.6519,
            raioMetros = 250,
            ativo = true
        )
    )

    val obras: List<LocalObra> = listOf(
        LocalObra(
            id = 9001,
            codigo = "TECAL-RJ-077",
            nome = "TECAL Matriz • Rua Estrela, 77 (Rio Comprido)",
            filialId = 1,
            contratoId = 901,
            localizacao = "CEP 20251-021 • Rio de Janeiro/RJ",
            versao = 1,
            ativo = true
        ),
        LocalObra(
            id = 9002,
            codigo = "TECAL-RJ-090",
            nome = "Subestação Tijuca • Praça Saens Peña",
            filialId = 1,
            contratoId = 901,
            localizacao = "CEP 20520-090 • Rio de Janeiro/RJ",
            versao = 1,
            ativo = true
        ),
        LocalObra(
            id = 9003,
            codigo = "TECAL-SP-100",
            nome = "Planta Industrial Paulista • Av. Paulista",
            filialId = 1,
            contratoId = 902,
            localizacao = "CEP 01310-100 • São Paulo/SP",
            versao = 1,
            ativo = true
        ),
        LocalObra(
            id = 9004,
            codigo = "TECAL-MG-007",
            nome = "Linha de Transmissão Centro • BH",
            filialId = 1,
            contratoId = 902,
            localizacao = "CEP 30130-007 • Belo Horizonte/MG",
            versao = 1,
            ativo = true
        ),
        LocalObra(
            id = 9005,
            codigo = "TECAL-RJ-008",
            nome = "Galpão Logístico Duque de Caxias",
            filialId = 1,
            contratoId = 901,
            localizacao = "CEP 25085-008 • Duque de Caxias/RJ",
            versao = 1,
            ativo = true
        ),
        LocalObra(
            id = 9006,
            codigo = "TECAL-OFF-006",
            nome = "Canteiro Remoto Sem CEP (Teste Offline)",
            filialId = 1,
            contratoId = 901,
            localizacao = "Área Rural • Sem CEP",
            versao = 1,
            ativo = true
        )
    )

    val etapas: List<LocalEtapaObra> = obras.map { obra ->
        LocalEtapaObra(
            id = obra.id * 10 + 1,
            obraId = obra.id,
            nome = "Vistoria de Campo (Teste)",
            ordem = 1,
            modeloChecklistId = 900,
            ativo = true
        )
    }

    val modelo: LocalModeloChecklist = LocalModeloChecklist(
        id = 900,
        nome = "Checklist Padrão de Campo (Teste)",
        versao = 1,
        ativo = true
    )

    val categoria: LocalCategoria = LocalCategoria(
        id = 900,
        nome = "Segurança e Estrutura"
    )

    val itens: List<LocalItemChecklist> = listOf(
        LocalItemChecklist(
            id = 9001,
            categoriaId = 900,
            titulo = "Sinalização de segurança e EPIs completos",
            tipoResposta = "CONFORME_NAO_CONFORME",
            precisaImagem = true,
            opcoesCustomizadas = null
        ),
        LocalItemChecklist(
            id = 9002,
            categoriaId = 900,
            titulo = "Integridade física dos painéis / estrutura",
            tipoResposta = "CONFORME_NAO_CONFORME",
            precisaImagem = false,
            opcoesCustomizadas = null
        ),
        LocalItemChecklist(
            id = 9003,
            categoriaId = 900,
            titulo = "Observações técnicas do inspetor",
            tipoResposta = "TEXTO",
            precisaImagem = false,
            opcoesCustomizadas = null
        )
    )

    val modeloItens: List<LocalModeloItem> = itens.mapIndexed { idx, item ->
        LocalModeloItem(
            modeloId = 900,
            itemId = item.id,
            ordem = idx + 1,
            obrigatorio = idx == 0
        )
    }
}
