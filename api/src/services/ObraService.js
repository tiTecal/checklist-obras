const prisma = require("../config/prisma");
const { AppError } = require("../middlewares/errorHandler");
const { logAudit } = require("../utils/auditLogger");

/**
 * Monta etapas, qualificações e termos pré-carregados a partir dos tipos de obra,
 * deduplicando automaticamente por modelo_checklist_id, qualificacao_id e termo_id.
 */
async function buildDefaultsFromTiposObra(tiposObraIds = [], tx = prisma) {
  if (!tiposObraIds || tiposObraIds.length === 0) {
    return { etapas: [], qualificacoesIds: [], termosIds: [] };
  }

  const tipos = await tx.tipoObra.findMany({
    where: { id: { in: tiposObraIds }, ativo: true },
    include: {
      modelos: { orderBy: { ordem: "asc" } },
      qualificacoes: true,
      termos: true,
    },
  });

  const modelosVistos = new Set();
  const etapas = [];
  const qualSet = new Set();
  const termoSet = new Set();

  let ordemGlobal = 1;
  for (const tipo of tipos) {
    for (const m of tipo.modelos) {
      if (!modelosVistos.has(m.modelo_checklist_id)) {
        modelosVistos.add(m.modelo_checklist_id);
        etapas.push({
          tipo_obra_id: tipo.id,
          nome: m.nome_etapa_padrao,
          ordem: ordemGlobal++,
          modelo_checklist_id: m.modelo_checklist_id,
        });
      }
    }
    for (const q of tipo.qualificacoes) qualSet.add(q.qualificacao_id);
    for (const t of tipo.termos) termoSet.add(t.termo_id);
  }

  return {
    etapas,
    qualificacoesIds: Array.from(qualSet),
    termosIds: Array.from(termoSet),
  };
}

async function getAll(userContext, isMobile = false) {
  const where = {};
  if (isMobile) {
    where.status = "CONFIRMADO";
    where.ativo = true;
  }
  if (userContext?.tipo_vinculo === "CONTRATO" && userContext?.contrato_id) {
    where.contrato_id = userContext.contrato_id;
  }

  return prisma.obra.findMany({
    where,
    include: {
      filial: true,
      contrato: true,
      tipos: { include: { tipoObra: true } },
      etapas: { where: { ativo: true }, orderBy: { ordem: "asc" } },
      qualificacoes: { include: { qualificacao: true } },
      termos: { include: { termo: true } },
      aprovadores: true,
    },
    orderBy: [{ nome: "asc" }, { versao: "desc" }],
  });
}

async function getById(id, userContext) {
  const obra = await prisma.obra.findUnique({
    where: { id },
    include: {
      filial: true,
      contrato: true,
      tipos: { include: { tipoObra: true } },
      etapas: { where: { ativo: true }, orderBy: { ordem: "asc" } },
      qualificacoes: { include: { qualificacao: true } },
      termos: { include: { termo: true } },
      aprovadores: true,
    },
  });
  if (!obra) throw new AppError("Obra não encontrada.", 404);

  if (
    userContext?.tipo_vinculo === "CONTRATO" &&
    userContext?.contrato_id &&
    obra.contrato_id !== userContext.contrato_id
  ) {
    throw new AppError("Sem permissão para acessar esta obra.", 403);
  }

  return obra;
}

async function create(data, userId) {
  const {
    tipos_obra_ids = [],
    etapas,
    qualificacoes_ids,
    termos_ids,
    aprovadores_ids = [],
    ...fields
  } = data;

  return prisma.$transaction(async (tx) => {
    const defaults = await buildDefaultsFromTiposObra(tipos_obra_ids, tx);
    const finalEtapas = etapas !== undefined ? etapas : defaults.etapas;
    const finalQuals = qualificacoes_ids !== undefined ? qualificacoes_ids : defaults.qualificacoesIds;
    const finalTermos = termos_ids !== undefined ? termos_ids : defaults.termosIds;

    const created = await tx.obra.create({
      data: {
        ...fields,
        status: "RASCUNHO",
        versao: 1,
        tipos: {
          create: tipos_obra_ids.map((tipo_obra_id) => ({ tipo_obra_id })),
        },
        etapas: {
          create: finalEtapas.map((e, idx) => ({
            tipo_obra_id: e.tipo_obra_id ?? null,
            nome: e.nome,
            ordem: e.ordem ?? idx + 1,
            modelo_checklist_id: e.modelo_checklist_id,
          })),
        },
        qualificacoes: {
          create: finalQuals.map((qualificacao_id) => ({ qualificacao_id })),
        },
        termos: {
          create: finalTermos.map((termo_id) => ({ termo_id })),
        },
        aprovadores: {
          create: aprovadores_ids.map((usuario_id) => ({ usuario_id })),
        },
      },
      include: { tipos: true, etapas: true, qualificacoes: true, termos: true, aprovadores: true },
    });

    await logAudit({
      usuarioId: userId,
      acao: "INSERT",
      tabela: "obras",
      registroId: created.id,
      dadosNovos: created,
    }, tx);

    return created;
  });
}

async function update(id, data, userId, userContext) {
  const existing = await getById(id, userContext);
  if (existing.status !== "RASCUNHO") {
    throw new AppError("Apenas obras em RASCUNHO podem ser editadas. Crie uma nova versão.", 400);
  }

  const {
    tipos_obra_ids,
    etapas,
    qualificacoes_ids,
    termos_ids,
    aprovadores_ids,
    ...fields
  } = data;

  return prisma.$transaction(async (tx) => {
    let defaults = null;
    if (tipos_obra_ids !== undefined) {
      await tx.obraTipo.deleteMany({ where: { obra_id: id } });
      if (tipos_obra_ids.length > 0) {
        await tx.obraTipo.createMany({
          data: tipos_obra_ids.map((tipo_obra_id) => ({ obra_id: id, tipo_obra_id })),
        });
      }
      defaults = await buildDefaultsFromTiposObra(tipos_obra_ids, tx);
    }

    const finalEtapas = etapas !== undefined ? etapas : defaults?.etapas;
    if (finalEtapas !== undefined) {
      await tx.etapaObra.deleteMany({ where: { obra_id: id } });
      if (finalEtapas.length > 0) {
        await tx.etapaObra.createMany({
          data: finalEtapas.map((e, idx) => ({
            obra_id: id,
            tipo_obra_id: e.tipo_obra_id ?? null,
            nome: e.nome,
            ordem: e.ordem ?? idx + 1,
            modelo_checklist_id: e.modelo_checklist_id,
          })),
        });
      }
    }

    const finalQuals = qualificacoes_ids !== undefined ? qualificacoes_ids : defaults?.qualificacoesIds;
    if (finalQuals !== undefined) {
      await tx.obraQualificacao.deleteMany({ where: { obra_id: id } });
      if (finalQuals.length > 0) {
        await tx.obraQualificacao.createMany({
          data: finalQuals.map((qualificacao_id) => ({ obra_id: id, qualificacao_id })),
        });
      }
    }

    const finalTermos = termos_ids !== undefined ? termos_ids : defaults?.termosIds;
    if (finalTermos !== undefined) {
      await tx.obraTermo.deleteMany({ where: { obra_id: id } });
      if (finalTermos.length > 0) {
        await tx.obraTermo.createMany({
          data: finalTermos.map((termo_id) => ({ obra_id: id, termo_id })),
        });
      }
    }

    if (aprovadores_ids !== undefined) {
      await tx.obraUsuarioAprovador.deleteMany({ where: { obra_id: id } });
      if (aprovadores_ids.length > 0) {
        await tx.obraUsuarioAprovador.createMany({
          data: aprovadores_ids.map((usuario_id) => ({ obra_id: id, usuario_id })),
        });
      }
    }

    const updated = await tx.obra.update({
      where: { id },
      data: fields,
      include: { tipos: true, etapas: true, qualificacoes: true, termos: true, aprovadores: true },
    });

    await logAudit({
      usuarioId: userId,
      acao: "UPDATE",
      tabela: "obras",
      registroId: id,
      dadosAntigos: existing,
      dadosNovos: updated,
    }, tx);

    return updated;
  });
}

async function createVersion(id, userId, userContext) {
  const atual = await getById(id, userContext);
  if (atual.status !== "CONFIRMADO") {
    throw new AppError("Apenas obras CONFIRMADAS podem gerar uma nova versão.", 400);
  }

  const origemId = atual.obra_origem_id || atual.id;

  const rascunhoExistente = await prisma.obra.findFirst({
    where: { obra_origem_id: origemId, status: "RASCUNHO" },
  });
  if (rascunhoExistente) {
    throw new AppError("Já existe um rascunho pendente para esta obra.", 409);
  }

  return prisma.$transaction(async (tx) => {
    const novaObra = await tx.obra.create({
      data: {
        codigo: atual.codigo,
        nome: atual.nome,
        filial_id: atual.filial_id,
        contrato_id: atual.contrato_id,
        localizacao: atual.localizacao,
        status: "RASCUNHO",
        versao: atual.versao + 1,
        obra_origem_id: origemId,
        ativo: true,
        tipos: {
          create: atual.tipos.map((t) => ({ tipo_obra_id: t.tipo_obra_id })),
        },
        etapas: {
          create: atual.etapas.map((e) => ({
            tipo_obra_id: e.tipo_obra_id,
            nome: e.nome,
            ordem: e.ordem,
            modelo_checklist_id: e.modelo_checklist_id,
            ativo: e.ativo,
          })),
        },
        qualificacoes: {
          create: atual.qualificacoes.map((q) => ({ qualificacao_id: q.qualificacao_id })),
        },
        termos: {
          create: atual.termos.map((t) => ({ termo_id: t.termo_id })),
        },
        aprovadores: {
          create: atual.aprovadores.map((a) => ({ usuario_id: a.usuario_id })),
        },
      },
      include: { tipos: true, etapas: true, qualificacoes: true, termos: true, aprovadores: true },
    });

    await logAudit({
      usuarioId: userId,
      acao: "VERSION",
      tabela: "obras",
      registroId: novaObra.id,
      dadosNovos: novaObra,
    }, tx);

    return novaObra;
  });
}

async function confirmVersion(id, userId, userContext) {
  const rascunho = await getById(id, userContext);
  if (rascunho.status !== "RASCUNHO") {
    throw new AppError("Apenas obras em RASCUNHO podem ser confirmadas.", 400);
  }

  const origemId = rascunho.obra_origem_id || rascunho.id;

  return prisma.$transaction(async (tx) => {
    await tx.obra.updateMany({
      where: {
        status: "CONFIRMADO",
        OR: [{ id: origemId }, { obra_origem_id: origemId }],
      },
      data: { status: "ARQUIVADO", ativo: false },
    });

    const confirmada = await tx.obra.update({
      where: { id: rascunho.id },
      data: {
        status: "CONFIRMADO",
        ativo: true,
        obra_origem_id: rascunho.obra_origem_id || rascunho.id,
      },
      include: { tipos: true, etapas: true, qualificacoes: true, termos: true, aprovadores: true },
    });

    await logAudit({
      usuarioId: userId,
      acao: "CONFIRM",
      tabela: "obras",
      registroId: confirmada.id,
      dadosNovos: confirmada,
    }, tx);

    return confirmada;
  });
}

module.exports = {
  buildDefaultsFromTiposObra,
  getAll,
  getById,
  create,
  update,
  createVersion,
  confirmVersion,
};
