const prisma = require("../config/prisma");
const { logAudit } = require("../utils/auditLogger");
const EmailService = require("../services/EmailService");

async function getAll(req, res, next) {
  try {
    const logs = await prisma.logAuditoria.findMany({
      include: { usuario: { select: { id: true, nome: true, usuario: true } } },
      orderBy: { created_at: "desc" },
      take: 200,
    });
    return res.json(logs);
  } catch (err) {
    return next(err);
  }
}

async function reportUnauthorized(req, res, next) {
  try {
    const { obra_id, motivo, tipo_evento, latitude, longitude } = req.body;

    await logAudit({
      usuarioId: req.user?.id,
      acao: `UNAUTHORIZED_${tipo_evento}`,
      tabela: "obras",
      registroId: obra_id || null,
      dadosNovos: { motivo, tipo_evento, latitude, longitude },
    });

    await EmailService.sendUnauthorizedAlert({
      obraId: obra_id,
      usuario: req.user,
      tipoEvento: tipo_evento,
      motivo,
    });

    return res.status(201).json({ recorded: true });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getAll,
  reportUnauthorized,
};
