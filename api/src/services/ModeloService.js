const prisma = require("../config/prisma");
const { AppError } = require("../middlewares/errorHandler");
const { logAudit } = require("../utils/auditLogger");

async function getAll(isMobile = false) {
  return prisma.modeloChecklist.findMany({
    where: isMobile ? { status: "CONFIRMADO", ativo: true } : undefined,
    include: {
      itens: {
        include: { item: { include: { categoria: true } } },
        orderBy: { ordem: "asc" },
      },
    },
    orderBy: [{ nome: "asc" }, { versao: "desc" }],
  });
}

async function getById(id) {
  const modelo = await prisma.modeloChecklist.findUnique({
    where: { id },
    include: {
      itens: {
        include: { item: { include: { categoria: true } } },
        orderBy: { ordem: "asc" },
      },
    },
  });
  if (!modelo) throw new AppError("Modelo de checklist não encontrado.", 404);
  return modelo;
}

async function create(data, userId) {
  const { itens = [], ...fields } = data;
  return prisma.$transaction(async (tx) => {
    const created = await tx.modeloChecklist.create({
      data: {
        ...fields,
        status: "RASCUNHO",
        versao: 1,
        itens: {
          create: itens.map((i) => ({
            item_id: i.item_id,
            ordem: i.ordem ?? 1,
            obrigatorio: i.obrigatorio ?? true,
          })),
        },
      },
      include: { itens: true },
    });

    await logAudit({
      usuarioId: userId,
      acao: "INSERT",
      tabela: "modelos_checklist",
      registroId: created.id,
      dadosNovos: created,
    }, tx);

    return created;
  });
}

async function update(id, data, userId) {
  const existing = await getById(id);
  if (existing.status !== "RASCUNHO") {
    throw new AppError("Apenas modelos em RASCUNHO podem ser editados. Crie uma nova versão.", 400);
  }
  const { itens, ...fields } = data;

  return prisma.$transaction(async (tx) => {
    if (itens !== undefined) {
      await tx.modeloItem.deleteMany({ where: { modelo_id: id } });
      if (itens.length > 0) {
        await tx.modeloItem.createMany({
          data: itens.map((i) => ({
            modelo_id: id,
            item_id: i.item_id,
            ordem: i.ordem ?? 1,
            obrigatorio: i.obrigatorio ?? true,
          })),
        });
      }
    }

    const updated = await tx.modeloChecklist.update({
      where: { id },
      data: fields,
      include: { itens: true },
    });

    await logAudit({
      usuarioId: userId,
      acao: "UPDATE",
      tabela: "modelos_checklist",
      registroId: id,
      dadosAntigos: existing,
      dadosNovos: updated,
    }, tx);

    return updated;
  });
}

async function replaceItens(id, itens, userId) {
  const existing = await getById(id);
  if (existing.status !== "RASCUNHO") {
    throw new AppError("Apenas modelos em RASCUNHO podem ter itens alterados.", 400);
  }

  return prisma.$transaction(async (tx) => {
    await tx.modeloItem.deleteMany({ where: { modelo_id: id } });
    if (itens.length > 0) {
      await tx.modeloItem.createMany({
        data: itens.map((i) => ({
          modelo_id: id,
          item_id: i.item_id,
          ordem: i.ordem ?? 1,
          obrigatorio: i.obrigatorio ?? true,
        })),
      });
    }
    const updated = await tx.modeloChecklist.findUnique({
      where: { id },
      include: { itens: { orderBy: { ordem: "asc" } } },
    });

    await logAudit({
      usuarioId: userId,
      acao: "UPDATE_ITENS",
      tabela: "modelos_checklist",
      registroId: id,
      dadosNovos: updated,
    }, tx);

    return updated;
  });
}

async function createVersion(id, userId) {
  const atual = await getById(id);
  if (atual.status !== "CONFIRMADO") {
    throw new AppError("Apenas um modelo CONFIRMADO pode gerar uma nova versão.", 400);
  }

  const origemId = atual.modelo_origem_id || atual.id;

  const rascunhoExistente = await prisma.modeloChecklist.findFirst({
    where: { modelo_origem_id: origemId, status: "RASCUNHO" },
  });
  if (rascunhoExistente) {
    throw new AppError("Já existe um rascunho pendente para este modelo.", 409);
  }

  return prisma.$transaction(async (tx) => {
    const novaVersao = await tx.modeloChecklist.create({
      data: {
        nome: atual.nome,
        status: "RASCUNHO",
        versao: atual.versao + 1,
        modelo_origem_id: origemId,
        ativo: true,
        itens: {
          create: atual.itens.map((i) => ({
            item_id: i.item_id,
            ordem: i.ordem,
            obrigatorio: i.obrigatorio,
          })),
        },
      },
      include: { itens: true },
    });

    await logAudit({
      usuarioId: userId,
      acao: "VERSION",
      tabela: "modelos_checklist",
      registroId: novaVersao.id,
      dadosNovos: novaVersao,
    }, tx);

    return novaVersao;
  });
}

async function confirmVersion(id, userId) {
  const rascunho = await getById(id);
  if (rascunho.status !== "RASCUNHO") {
    throw new AppError("Apenas modelos em RASCUNHO podem ser confirmados.", 400);
  }

  const origemId = rascunho.modelo_origem_id || rascunho.id;

  return prisma.$transaction(async (tx) => {
    const anteriores = await tx.modeloChecklist.findMany({
      where: {
        status: "CONFIRMADO",
        OR: [{ id: origemId }, { modelo_origem_id: origemId }],
      },
      select: { id: true },
    });
    const anterioresIds = anteriores.map((a) => a.id);

    if (anterioresIds.length > 0) {
      await tx.modeloChecklist.updateMany({
        where: { id: { in: anterioresIds } },
        data: { status: "ARQUIVADO", ativo: false },
      });

      // Atualiza etapas_obra ativas e tipo_obra_modelos para apontarem para a nova versão confirmada
      await tx.etapaObra.updateMany({
        where: { modelo_checklist_id: { in: anterioresIds }, ativo: true },
        data: { modelo_checklist_id: rascunho.id },
      });

      await tx.tipoObraModelo.updateMany({
        where: { modelo_checklist_id: { in: anterioresIds } },
        data: { modelo_checklist_id: rascunho.id },
      });
    }

    const confirmado = await tx.modeloChecklist.update({
      where: { id: rascunho.id },
      data: {
        status: "CONFIRMADO",
        ativo: true,
        modelo_origem_id: rascunho.modelo_origem_id || rascunho.id,
      },
      include: { itens: true },
    });

    await logAudit({
      usuarioId: userId,
      acao: "CONFIRM",
      tabela: "modelos_checklist",
      registroId: confirmado.id,
      dadosNovos: confirmado,
    }, tx);

    return confirmado;
  });
}

module.exports = {
  getAll,
  getById,
  create,
  update,
  replaceItens,
  createVersion,
  confirmVersion,
};
