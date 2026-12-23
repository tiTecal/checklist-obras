const bcrypt = require("bcryptjs");
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

async function getOrCreateFilial(nome) {
  const existing = await prisma.filial.findFirst({ where: { nome } });
  if (existing) return existing;
  return prisma.filial.create({ data: { nome, ativo: true } });
}

async function getOrCreateQualificacao(nome, descricao) {
  const existing = await prisma.qualificacao.findFirst({ where: { nome } });
  if (existing) return existing;
  return prisma.qualificacao.create({ data: { nome, descricao, ativo: true } });
}

async function getOrCreateTermo(titulo, conteudo) {
  const existing = await prisma.termoSeguranca.findFirst({ where: { titulo } });
  if (existing) return existing;
  return prisma.termoSeguranca.create({ data: { titulo, conteudo, ativo: true } });
}

async function getOrCreateCategoria(nome) {
  const existing = await prisma.categoria.findFirst({ where: { nome } });
  if (existing) return existing;
  return prisma.categoria.create({ data: { nome, ativo: true } });
}

async function getOrCreateItem(categoria_id, titulo, tipo_resposta, precisa_imagem = false, opcoes_customizadas = null) {
  const existing = await prisma.itemChecklist.findFirst({ where: { categoria_id, titulo } });
  if (existing) return existing;
  return prisma.itemChecklist.create({
    data: { categoria_id, titulo, tipo_resposta, precisa_imagem, opcoes_customizadas, ativo: true },
  });
}

async function getOrCreateModelo(nome, status = "CONFIRMADO") {
  const existing = await prisma.modeloChecklist.findFirst({ where: { nome } });
  if (existing) return existing;
  return prisma.modeloChecklist.create({ data: { nome, status, versao: 1, ativo: true } });
}

async function getOrCreateTipoObra(nome, descricao) {
  const existing = await prisma.tipoObra.findFirst({ where: { nome } });
  if (existing) return existing;
  return prisma.tipoObra.create({ data: { nome, descricao, ativo: true } });
}

async function main() {
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || "admin123";
  const defaultPassword = "123456";
  const saltRounds = Number(process.env.SALT_ROUNDS || 10);
  const adminHash = await bcrypt.hash(adminPassword, saltRounds);
  const defaultHash = await bcrypt.hash(defaultPassword, saltRounds);

  // 1. Filiais
  const filialMatriz = await getOrCreateFilial("Matriz");
  const filialSul = await getOrCreateFilial("Filial Sul");
  const filialSudeste = await getOrCreateFilial("Filial Sudeste");

  // 2. Contratos
  const contrato1 = await prisma.contrato.upsert({
    where: { numero_contrato: "CT-2026-001" },
    update: {},
    create: {
      numero_contrato: "CT-2026-001",
      razao_social: "TECAL Montagens Industriais Ltda",
      cnpj: "12.345.678/0001-90",
      responsavel: "Carlos Eduardo",
      latitude: -23.55052,
      longitude: -46.633308,
      raio_metros: 500,
      ativo: true,
    },
  });

  const contrato2 = await prisma.contrato.upsert({
    where: { numero_contrato: "CT-2026-002" },
    update: {},
    create: {
      numero_contrato: "CT-2026-002",
      razao_social: "Energia Sul Engenharia S.A.",
      cnpj: "98.765.432/0001-10",
      responsavel: "Mariana Costa",
      latitude: -25.428954,
      longitude: -49.267137,
      raio_metros: 300,
      ativo: true,
    },
  });

  // 3. Usuários
  const adminUser = await prisma.usuario.upsert({
    where: { usuario: "admin" },
    update: {
      nome: "Administrador",
<<<<<<< HEAD
      email: "admin@tecal.com.br",
=======
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
      admin: true,
      aprovador: true,
      sesmt: true,
      relatorio: true,
      ativo: true,
    },
    create: {
      nome: "Administrador",
      usuario: "admin",
      chapa: "0001",
<<<<<<< HEAD
      email: "admin@tecal.com.br",
=======
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
      senha_hash: adminHash,
      tipo_vinculo: "INTERNO",
      admin: true,
      aprovador: true,
      sesmt: true,
      relatorio: true,
      ativo: true,
    },
  });

  const aprovadorUser = await prisma.usuario.upsert({
    where: { usuario: "aprovador1" },
    update: {},
    create: {
      nome: "Ricardo Almeida (Aprovador)",
      usuario: "aprovador1",
      chapa: "1001",
      senha_hash: defaultHash,
      tipo_vinculo: "INTERNO",
      aprovador: true,
      relatorio: true,
      ativo: true,
    },
  });

  const sesmtUser = await prisma.usuario.upsert({
    where: { usuario: "sesmt1" },
    update: {},
    create: {
      nome: "Fernanda Lima (SESMT)",
      usuario: "sesmt1",
      chapa: "1002",
      senha_hash: defaultHash,
      tipo_vinculo: "INTERNO",
      sesmt: true,
      relatorio: true,
      ativo: true,
    },
  });

  const inspetorUser = await prisma.usuario.upsert({
    where: { usuario: "inspetor1" },
    update: {},
    create: {
      nome: "João Silva (Inspetor)",
      usuario: "inspetor1",
      chapa: "1003",
      senha_hash: defaultHash,
      tipo_vinculo: "INTERNO",
      ativo: true,
    },
  });

  const terceiroUser = await prisma.usuario.upsert({
    where: { usuario: "terceiro1" },
    update: {},
    create: {
      nome: "Lucas Pereira (Terceiro)",
      usuario: "terceiro1",
      chapa: "2001",
      senha_hash: defaultHash,
      tipo_vinculo: "CONTRATO",
      contrato_id: contrato1.id,
      ativo: true,
    },
  });

  // 4. Emails de Notificação
  await prisma.emailNotificacao.upsert({
    where: { email: "engenharia@tecal.com.br" },
    update: {},
    create: { nome: "Equipe Engenharia", email: "engenharia@tecal.com.br", ativo: true },
  });
  await prisma.emailNotificacao.upsert({
    where: { email: "sesmt@tecal.com.br" },
    update: {},
    create: { nome: "Equipe SESMT", email: "sesmt@tecal.com.br", ativo: true },
  });

  // 5. Qualificações
  const nr10 = await getOrCreateQualificacao("NR-10", "Segurança em Instalações e Serviços em Eletricidade");
  const nr35 = await getOrCreateQualificacao("NR-35", "Trabalho em Altura");
  const nr12 = await getOrCreateQualificacao("NR-12", "Segurança no Trabalho em Máquinas e Equipamentos");

  const nextYear = new Date();
  nextYear.setFullYear(nextYear.getFullYear() + 1);

  for (const [uId, qId] of [
    [inspetorUser.id, nr10.id],
    [inspetorUser.id, nr35.id],
    [terceiroUser.id, nr10.id],
  ]) {
    await prisma.usuarioQualificacao.upsert({
      where: { usuario_id_qualificacao_id: { usuario_id: uId, qualificacao_id: qId } },
      update: { data_validade: nextYear },
      create: { usuario_id: uId, qualificacao_id: qId, data_validade: nextYear },
    });
  }

  // 6. Termos de Segurança
  const termoAPR = await getOrCreateTermo(
    "Análise Preliminar de Risco (APR)",
    "Declaro que realizei a inspeção visual da área, identifiquei os riscos envolvidos e utilizei todos os EPIs obrigatórios antes de iniciar a vistoria."
  );
  const termoCampo = await getOrCreateTermo(
    "Termo de Responsabilidade em Campo",
    "Declaro que as informações e fotografias registradas nesta vistoria são verídicas e correspondem ao estado atual da obra."
  );

  // 7. Categorias e Itens de Checklist
  const catSeguranca = await getOrCreateCategoria("Segurança do Trabalho");
  const catEletrica = await getOrCreateCategoria("Elétrica / Painéis");
  const catEstrutura = await getOrCreateCategoria("Civil / Estrutura");

  const itemEPI = await getOrCreateItem(catSeguranca.id, "Equipe utilizando EPIs obrigatórios (capacete, luva, bota)?", "CONFORME_NAO_CONFORME", true);
  const itemIsolamento = await getOrCreateItem(catSeguranca.id, "Área devidamente sinalizada e isolada?", "CONFORME_NAO_CONFORME", false);
  const itemAterramento = await getOrCreateItem(catEletrica.id, "Aterramento do painel conectado conforme projeto?", "CONFORME_NAO_CONFORME", true);
  const itemIdentificacao = await getOrCreateItem(catEletrica.id, "Circuitos e disjuntores identificados com plaquetas?", "CONFORME_NAO_CONFORME", false);
  const itemTensao = await getOrCreateItem(catEletrica.id, "Tensão medida na entrada (V)", "NUMERO", false);
  const itemObsEletrica = await getOrCreateItem(catEletrica.id, "Observações técnicas do painel", "TEXTO", false);
  const itemFixacao = await getOrCreateItem(catEstrutura.id, "Estrutura de suporte fixada e nivelada?", "CONFORME_NAO_CONFORME", true);
  const itemAcabamento = await getOrCreateItem(
    catEstrutura.id,
    "Estado geral do acabamento",
    "OPCOES",
    false,
    JSON.stringify(["Ótimo", "Bom", "Regular", "Necessita Reparo"])
  );

  // 8. Modelos de Checklist
  const modeloPainel = await getOrCreateModelo("Checklist Padrão de Montagem de Painel", "CONFIRMADO");
  const modeloComiss = await getOrCreateModelo("Checklist de Comissionamento Elétrico", "CONFIRMADO");
  await getOrCreateModelo("Checklist de Segurança em Altura (Rascunho)", "RASCUNHO");

  const modeloPainelItens = [
    [itemEPI.id, 1, true],
    [itemIsolamento.id, 2, true],
    [itemFixacao.id, 3, true],
    [itemAterramento.id, 4, true],
    [itemAcabamento.id, 5, false],
  ];
  for (const [item_id, ordem, obrigatorio] of modeloPainelItens) {
    await prisma.modeloItem.upsert({
      where: { modelo_id_item_id: { modelo_id: modeloPainel.id, item_id } },
      update: { ordem, obrigatorio },
      create: { modelo_id: modeloPainel.id, item_id, ordem, obrigatorio },
    });
  }

  const modeloComissItens = [
    [itemAterramento.id, 1, true],
    [itemIdentificacao.id, 2, true],
    [itemTensao.id, 3, true],
    [itemObsEletrica.id, 4, false],
  ];
  for (const [item_id, ordem, obrigatorio] of modeloComissItens) {
    await prisma.modeloItem.upsert({
      where: { modelo_id_item_id: { modelo_id: modeloComiss.id, item_id } },
      update: { ordem, obrigatorio },
      create: { modelo_id: modeloComiss.id, item_id, ordem, obrigatorio },
    });
  }

  // 9. Tipos de Obra
  const tipoPainel = await getOrCreateTipoObra("Montagem de Painéis Elétricos", "Instalação e comissionamento de quadros e painéis");
  const tipoManutencao = await getOrCreateTipoObra("Manutenção Industrial", "Serviços preventivos e corretivos em planta");

  await prisma.tipoObraModelo.upsert({
    where: { tipo_obra_id_modelo_checklist_id: { tipo_obra_id: tipoPainel.id, modelo_checklist_id: modeloPainel.id } },
    update: {},
    create: { tipo_obra_id: tipoPainel.id, modelo_checklist_id: modeloPainel.id, nome_etapa_padrao: "Montagem Mecânica e Elétrica", ordem: 1 },
  });
  await prisma.tipoObraModelo.upsert({
    where: { tipo_obra_id_modelo_checklist_id: { tipo_obra_id: tipoPainel.id, modelo_checklist_id: modeloComiss.id } },
    update: {},
    create: { tipo_obra_id: tipoPainel.id, modelo_checklist_id: modeloComiss.id, nome_etapa_padrao: "Comissionamento", ordem: 2 },
  });
  await prisma.tipoObraQualificacao.upsert({
    where: { tipo_obra_id_qualificacao_id: { tipo_obra_id: tipoPainel.id, qualificacao_id: nr10.id } },
    update: {},
    create: { tipo_obra_id: tipoPainel.id, qualificacao_id: nr10.id },
  });
  await prisma.tipoObraTermo.upsert({
    where: { tipo_obra_id_termo_id: { tipo_obra_id: tipoPainel.id, termo_id: termoAPR.id } },
    update: {},
    create: { tipo_obra_id: tipoPainel.id, termo_id: termoAPR.id },
  });

  // 10. Obras
  let obra1 = await prisma.obra.findFirst({ where: { codigo: "OBRA-2026-001" } });
  if (!obra1) {
    obra1 = await prisma.obra.create({
      data: {
        codigo: "OBRA-2026-001",
        nome: "Subestação Principal - Planta São Paulo",
        filial_id: filialMatriz.id,
        contrato_id: contrato1.id,
        localizacao: "Av. Paulista, 1000 - São Paulo/SP",
        status: "CONFIRMADO",
        versao: 1,
        ativo: true,
      },
    });
  }

  let obra2 = await prisma.obra.findFirst({ where: { codigo: "OBRA-2026-002" } });
  if (!obra2) {
    obra2 = await prisma.obra.create({
      data: {
        codigo: "OBRA-2026-002",
        nome: "Adequação Painéis Linha 2 - Curitiba",
        filial_id: filialSul.id,
        contrato_id: contrato2.id,
        localizacao: "Distrito Industrial - Curitiba/PR",
        status: "RASCUNHO",
        versao: 1,
        ativo: true,
      },
    });
  }

  await prisma.obraTipo.upsert({
    where: { obra_id_tipo_obra_id: { obra_id: obra1.id, tipo_obra_id: tipoPainel.id } },
    update: {},
    create: { obra_id: obra1.id, tipo_obra_id: tipoPainel.id },
  });
  await prisma.obraTipo.upsert({
    where: { obra_id_tipo_obra_id: { obra_id: obra2.id, tipo_obra_id: tipoManutencao.id } },
    update: {},
    create: { obra_id: obra2.id, tipo_obra_id: tipoManutencao.id },
  });

  let etapa1 = await prisma.etapaObra.findFirst({ where: { obra_id: obra1.id, nome: "Montagem Mecânica e Elétrica" } });
  if (!etapa1) {
    etapa1 = await prisma.etapaObra.create({
      data: {
        obra_id: obra1.id,
        tipo_obra_id: tipoPainel.id,
        nome: "Montagem Mecânica e Elétrica",
        ordem: 1,
        modelo_checklist_id: modeloPainel.id,
        ativo: true,
      },
    });
  }

  let etapa2 = await prisma.etapaObra.findFirst({ where: { obra_id: obra1.id, nome: "Comissionamento" } });
  if (!etapa2) {
    etapa2 = await prisma.etapaObra.create({
      data: {
        obra_id: obra1.id,
        tipo_obra_id: tipoPainel.id,
        nome: "Comissionamento",
        ordem: 2,
        modelo_checklist_id: modeloComiss.id,
        ativo: true,
      },
    });
  }

  await prisma.obraQualificacao.upsert({
    where: { obra_id_qualificacao_id: { obra_id: obra1.id, qualificacao_id: nr10.id } },
    update: {},
    create: { obra_id: obra1.id, qualificacao_id: nr10.id },
  });
  await prisma.obraTermo.upsert({
    where: { obra_id_termo_id: { obra_id: obra1.id, termo_id: termoAPR.id } },
    update: {},
    create: { obra_id: obra1.id, termo_id: termoAPR.id },
  });
  await prisma.obraTermo.upsert({
    where: { obra_id_termo_id: { obra_id: obra1.id, termo_id: termoCampo.id } },
    update: {},
    create: { obra_id: obra1.id, termo_id: termoCampo.id },
  });
  await prisma.obraUsuarioAprovador.upsert({
    where: { obra_id_usuario_id: { obra_id: obra1.id, usuario_id: aprovadorUser.id } },
    update: {},
    create: { obra_id: obra1.id, usuario_id: aprovadorUser.id },
  });

  // 11. Vistorias (exemplos em todos os status)
  const vistoriasSeed = [
    {
      uuid: "seed-vistoria-001",
      obra_id: obra1.id,
      obra_codigo: obra1.codigo,
      etapa_id: etapa1.id,
      medicao_ref: "MED-01",
      usuario_id: inspetorUser.id,
      modelo_checklist_id: modeloPainel.id,
      status: "CONCLUIDA",
      latitude: -23.5506,
      longitude: -46.6334,
      distancia_contrato_metros: 14.5,
      fora_perimetro: false,
      respostas: [
        { item_id: itemEPI.id, resposta: "CONFORME", observacao: "Todos com EPI completo" },
        { item_id: itemIsolamento.id, resposta: "CONFORME", observacao: null },
        { item_id: itemFixacao.id, resposta: "CONFORME", observacao: "Chumbadores torqueados" },
        { item_id: itemAterramento.id, resposta: "CONFORME", observacao: null },
        { item_id: itemAcabamento.id, resposta: "Ótimo", observacao: null },
      ],
    },
    {
      uuid: "seed-vistoria-002",
      obra_id: obra1.id,
      obra_codigo: obra1.codigo,
      etapa_id: etapa2.id,
      medicao_ref: "MED-02",
      usuario_id: inspetorUser.id,
      modelo_checklist_id: modeloComiss.id,
      status: "VALIDADA",
      revisado_por: aprovadorUser.id,
      data_revisao: new Date(),
      latitude: -23.5505,
      longitude: -46.6333,
      distancia_contrato_metros: 5.2,
      fora_perimetro: false,
      respostas: [
        { item_id: itemAterramento.id, resposta: "CONFORME", observacao: "Resistência 1.8 Ohm" },
        { item_id: itemIdentificacao.id, resposta: "CONFORME", observacao: null },
        { item_id: itemTensao.id, resposta: "380", observacao: "Tensão trifásica estável" },
        { item_id: itemObsEletrica.id, resposta: "Painel liberado para energização.", observacao: null },
      ],
    },
    {
      uuid: "seed-vistoria-003",
      obra_id: obra1.id,
      obra_codigo: obra1.codigo,
      etapa_id: etapa1.id,
      medicao_ref: "MED-03",
      usuario_id: terceiroUser.id,
      modelo_checklist_id: modeloPainel.id,
      status: "REPROVADA",
      motivo_reprovacao: "Aterramento não conectado no barramento principal.",
      revisado_por: aprovadorUser.id,
      data_revisao: new Date(),
      latitude: -23.5507,
      longitude: -46.6335,
      distancia_contrato_metros: 28.0,
      fora_perimetro: false,
      respostas: [
        { item_id: itemEPI.id, resposta: "CONFORME", observacao: null },
        { item_id: itemIsolamento.id, resposta: "CONFORME", observacao: null },
        { item_id: itemFixacao.id, resposta: "CONFORME", observacao: null },
        { item_id: itemAterramento.id, resposta: "NAO_CONFORME", observacao: "Cabo desconectado" },
        { item_id: itemAcabamento.id, resposta: "Bom", observacao: null },
      ],
    },
    {
      uuid: "seed-vistoria-004",
      obra_id: obra1.id,
      obra_codigo: obra1.codigo,
      etapa_id: etapa1.id,
      medicao_ref: "MED-04",
      usuario_id: terceiroUser.id,
      modelo_checklist_id: modeloPainel.id,
      status: "RECUSADA",
      motivo_recusa: "Vistoria realizada fora do perímetro permitido do contrato.",
      revisado_por: sesmtUser.id,
      data_revisao: new Date(),
      latitude: -23.56,
      longitude: -46.65,
      distancia_contrato_metros: 1980.0,
      fora_perimetro: true,
      respostas: [
        { item_id: itemEPI.id, resposta: "CONFORME", observacao: null },
      ],
    },
  ];

  for (const v of vistoriasSeed) {
    const existing = await prisma.vistoria.findUnique({ where: { uuid: v.uuid } });
    if (!existing) {
      const { respostas, ...vistoriaData } = v;
      const created = await prisma.vistoria.create({ data: vistoriaData });
      for (const r of respostas) {
        await prisma.respostaVistoria.create({
          data: { vistoria_id: created.id, ...r },
        });
      }
    }
  }

  // 12. Log de Auditoria
  const existingLog = await prisma.logAuditoria.findFirst({ where: { acao: "SEED_COMPLETO" } });
  if (!existingLog) {
    await prisma.logAuditoria.create({
      data: {
        usuario_id: adminUser.id,
        acao: "SEED_COMPLETO",
        tabela: "sistema",
        registro_id: "0",
        dados_novos: JSON.stringify({ mensagem: "Seed completo executado com sucesso" }),
      },
    });
  }

  console.log("Seed completo concluído com sucesso!", {
    filiais: [filialMatriz.nome, filialSul.nome, filialSudeste.nome],
    usuarios: [adminUser.usuario, aprovadorUser.usuario, sesmtUser.usuario, inspetorUser.usuario, terceiroUser.usuario],
    obras: [obra1.codigo, obra2.codigo],
  });
}

main()
  .catch((err) => {
    console.error("Erro ao executar seed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
