const prisma = require("../config/prisma");
const { logAudit } = require("../utils/auditLogger");
const EmailService = require("../services/EmailService");

async function getAll(req, res, next) {
  try {
<<<<<<< HEAD
    const hasPagination = req.query.page !== undefined || req.query.limit !== undefined;
    if (hasPagination) {
      const page = Math.max(1, Number(req.query.page) || 1);
      const limit = Math.max(1, Math.min(Number(req.query.limit) || 25, 100));
      const [total, data] = await Promise.all([
        prisma.logAuditoria.count(),
        prisma.logAuditoria.findMany({
          include: { usuario: { select: { id: true, nome: true, usuario: true } } },
          orderBy: { created_at: "desc" },
          skip: (page - 1) * limit,
          take: limit,
        }),
      ]);
      return res.json({
        data,
        total,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      });
    }

=======
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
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
