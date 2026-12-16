const prisma = require("../config/prisma");
const { AppError } = require("../middlewares/errorHandler");
const { logAudit } = require("../utils/auditLogger");
const { validarPerimetroContrato } = require("../utils/geo");
const EmailService = require("./EmailService");

async function create(data, user) {
  const existing = await prisma.vistoria.findUnique({
    where: { uuid: data.uuid },
    select: { id: true, uuid: true, status: true },
  });

  if (existing) {
    return { idempotency: true, vistoria: existing };
  }

  const obra = await prisma.obra.findUnique({
    where: { id: data.obra_id },
    include: { contrato: true },
  });
  if (!obra) {
    throw new AppError("Obra informada não existe.", 404);
  }

  let distanciaContratoMetros = data.distancia_contrato_metros ?? null;
  let foraPerimetro = data.fora_perimetro ?? false;

  if (distanciaContratoMetros === null && data.latitude != null && data.longitude != null) {
    const geo = validarPerimetroContrato(data.latitude, data.longitude, obra.contrato);
    distanciaContratoMetros = geo.distanciaMetros;
    foraPerimetro = geo.foraPerimetro;
  }

  const vistoriaCriada = await prisma.$transaction(async (tx) => {
    const created = await tx.vistoria.create({
      data: {
        uuid: data.uuid,
        obra_id: data.obra_id,
        obra_codigo: obra.codigo,
        etapa_id: data.etapa_id,
        medicao_ref: data.medicao_ref ?? null,
        usuario_id: user.id,
        modelo_checklist_id: data.modelo_checklist_id,
        status: data.status || "CONCLUIDA",
        motivo_recusa: data.motivo_recusa ?? null,
        latitude: data.latitude ?? null,
        longitude: data.longitude ?? null,
        distancia_contrato_metros: distanciaContratoMetros,
        fora_perimetro: foraPerimetro,
        data_vistoria: data.data_vistoria ? new Date(data.data_vistoria) : new Date(),
        respostas: {
          create: (data.respostas || []).map((r) => ({
            item_id: r.item_id,
            resposta: r.resposta,
            observacao: r.observacao ?? null,
          })),
        },
        imagens: {
          create: (data.imagens || []).map((img) => ({
            item_id: img.item_id ?? null,
            base64: img.base64,
            type: img.type || "image/webp",
            descricao: img.descricao ?? null,
          })),
        },
      },
      include: {
        respostas: true,
        imagens: true,
      },
    });

    await logAudit({
      usuarioId: user.id,
      acao: "INSERT",
      tabela: "vistorias",
      registroId: created.id,
      dadosNovos: { id: created.id, uuid: created.uuid, status: created.status },
    }, tx);

    return created;
  });

  if (vistoriaCriada.status === "RECUSADA") {
    await EmailService.sendRefusedAlert({ vistoria: vistoriaCriada, obra, usuario: user });
  }

  return { idempotency: false, vistoria: vistoriaCriada };
}

async function getAll(filters = {}, user) {
  const where = {};

  if (user?.tipo_vinculo === "CONTRATO" && user?.contrato_id) {
    where.obra = { contrato_id: user.contrato_id };
  }
  if (filters.obra_codigo) {
    where.obra_codigo = filters.obra_codigo;
  }
  if (filters.obra_origem_id) {
    const oid = Number(filters.obra_origem_id);
    where.obra = {
      ...(where.obra || {}),
      OR: [{ id: oid }, { obra_origem_id: oid }],
    };
  }
  if (filters.etapa_id) {
    where.etapa_id = Number(filters.etapa_id);
  }
  if (filters.medicao_ref) {
    where.medicao_ref = filters.medicao_ref;
  }
  if (filters.status) {
    where.status = filters.status;
  }

  return prisma.vistoria.findMany({
    where,
    include: {
      obra: { include: { contrato: true } },
      etapa: true,
      usuario: { select: { id: true, nome: true, usuario: true, chapa: true } },
      revisor: { select: { id: true, nome: true } },
    },
    orderBy: { data_vistoria: "desc" },
  });
}

async function getById(id, user) {
  const vistoria = await prisma.vistoria.findUnique({
    where: { id },
    include: {
      obra: { include: { contrato: true } },
      etapa: true,
      modelo: true,
      usuario: { select: { id: true, nome: true, usuario: true, chapa: true } },
      revisor: { select: { id: true, nome: true } },
      respostas: { include: { item: { include: { categoria: true } } } },
      imagens: true,
    },
  });
  if (!vistoria) throw new AppError("Vistoria não encontrada.", 404);

  if (
    user?.tipo_vinculo === "CONTRATO" &&
    user?.contrato_id &&
    vistoria.obra?.contrato_id !== user.contrato_id
  ) {
    throw new AppError("Sem permissão para acessar esta vistoria.", 403);
  }

  return vistoria;
}

async function updateStatus(id, { status, motivo_reprovacao }, user) {
  if (status === "REPROVADA" && (!motivo_reprovacao || !motivo_reprovacao.trim())) {
    throw new AppError("Informe o motivo_reprovacao ao reprovar uma vistoria.", 400);
  }

  const existing = await getById(id, user);

  const updated = await prisma.vistoria.update({
    where: { id },
    data: {
      status,
      motivo_reprovacao: status === "REPROVADA" ? motivo_reprovacao : null,
      revisado_por: user.id,
      data_revisao: new Date(),
    },
  });

  await logAudit({
    usuarioId: user.id,
    acao: `STATUS_${status}`,
    tabela: "vistorias",
    registroId: id,
    dadosAntigos: { status: existing.status },
    dadosNovos: { status: updated.status, motivo_reprovacao: updated.motivo_reprovacao },
  });

  return updated;
}

async function updateBatchStatus(obraId, etapaId, { status, motivo_reprovacao }, user) {
  if (status === "REPROVADA" && (!motivo_reprovacao || !motivo_reprovacao.trim())) {
    throw new AppError("Informe o motivo_reprovacao ao reprovar em lote.", 400);
  }

  const result = await prisma.vistoria.updateMany({
    where: {
      obra_id: Number(obraId),
      etapa_id: Number(etapaId),
      status: { in: ["CONCLUIDA", "VALIDADA", "REPROVADA"] },
    },
    data: {
      status,
      motivo_reprovacao: status === "REPROVADA" ? motivo_reprovacao : null,
      revisado_por: user.id,
      data_revisao: new Date(),
    },
  });

  await logAudit({
    usuarioId: user.id,
    acao: `BATCH_STATUS_${status}`,
    tabela: "vistorias",
    registroId: `${obraId}:${etapaId}`,
    dadosNovos: { count: result.count, status, motivo_reprovacao },
  });

  return result;
}

module.exports = {
  create,
  getAll,
  getById,
  updateStatus,
  updateBatchStatus,
};
