const prisma = require("../config/prisma");
const { AppError } = require("../middlewares/errorHandler");
const { logAudit } = require("../utils/auditLogger");

async function getAll(onlyActive = false) {
  return prisma.tipoObra.findMany({
    where: onlyActive ? { ativo: true } : undefined,
    include: {
      modelos: {
        include: { modelo: true },
        orderBy: { ordem: "asc" },
      },
      qualificacoes: { include: { qualificacao: true } },
      termos: { include: { termo: true } },
    },
    orderBy: { nome: "asc" },
  });
}

async function getById(id) {
  const tipo = await prisma.tipoObra.findUnique({
    where: { id },
    include: {
      modelos: {
        include: { modelo: true },
        orderBy: { ordem: "asc" },
      },
      qualificacoes: { include: { qualificacao: true } },
      termos: { include: { termo: true } },
    },
  });
  if (!tipo) throw new AppError("Tipo de obra não encontrado.", 404);
  return tipo;
}

async function create(data, userId) {
  const { modelos = [], qualificacoes_ids = [], termos_ids = [], ...fields } = data;

  return prisma.$transaction(async (tx) => {
    const created = await tx.tipoObra.create({
      data: {
        ...fields,
        modelos: {
          create: modelos.map((m) => ({
            modelo_checklist_id: m.modelo_checklist_id,
            nome_etapa_padrao: m.nome_etapa_padrao,
            ordem: m.ordem ?? 1,
          })),
        },
        qualificacoes: {
          create: qualificacoes_ids.map((qualificacao_id) => ({ qualificacao_id })),
        },
        termos: {
          create: termos_ids.map((termo_id) => ({ termo_id })),
        },
      },
      include: { modelos: true, qualificacoes: true, termos: true },
    });

    await logAudit({
      usuarioId: userId,
      acao: "INSERT",
      tabela: "tipos_obra",
      registroId: created.id,
      dadosNovos: created,
    }, tx);

    return created;
  });
}

async function update(id, data, userId) {
  const existing = await getById(id);
  const { modelos, qualificacoes_ids, termos_ids, ...fields } = data;

  return prisma.$transaction(async (tx) => {
    if (modelos !== undefined) {
      await tx.tipoObraModelo.deleteMany({ where: { tipo_obra_id: id } });
      if (modelos.length > 0) {
        await tx.tipoObraModelo.createMany({
          data: modelos.map((m) => ({
            tipo_obra_id: id,
            modelo_checklist_id: m.modelo_checklist_id,
            nome_etapa_padrao: m.nome_etapa_padrao,
            ordem: m.ordem ?? 1,
          })),
        });
      }
    }

    if (qualificacoes_ids !== undefined) {
      await tx.tipoObraQualificacao.deleteMany({ where: { tipo_obra_id: id } });
      if (qualificacoes_ids.length > 0) {
        await tx.tipoObraQualificacao.createMany({
          data: qualificacoes_ids.map((qualificacao_id) => ({ tipo_obra_id: id, qualificacao_id })),
        });
      }
    }

    if (termos_ids !== undefined) {
      await tx.tipoObraTermo.deleteMany({ where: { tipo_obra_id: id } });
      if (termos_ids.length > 0) {
        await tx.tipoObraTermo.createMany({
          data: termos_ids.map((termo_id) => ({ tipo_obra_id: id, termo_id })),
        });
      }
    }

    const updated = await tx.tipoObra.update({
      where: { id },
      data: fields,
      include: { modelos: true, qualificacoes: true, termos: true },
    });

    await logAudit({
      usuarioId: userId,
      acao: "UPDATE",
      tabela: "tipos_obra",
      registroId: id,
      dadosAntigos: existing,
      dadosNovos: updated,
    }, tx);

    return updated;
  });
}

async function remove(id, userId) {
  const existing = await getById(id);
  const updated = await prisma.tipoObra.update({
    where: { id },
    data: { ativo: false },
  });
  await logAudit({
    usuarioId: userId,
    acao: "DELETE",
    tabela: "tipos_obra",
    registroId: id,
    dadosAntigos: existing,
    dadosNovos: updated,
  });
  return updated;
}

module.exports = {
  getAll,
  getById,
  create,
  update,
  remove,
};
