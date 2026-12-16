const prisma = require("../config/prisma");
const logger = require("./logger");

/**
 * Registra uma operação na tabela logs_auditoria sem interromper o fluxo principal em caso de falha.
 */
async function logAudit({
  usuarioId = null,
  acao,
  tabela,
  registroId = null,
  dadosAntigos = null,
  dadosNovos = null,
}, tx = prisma) {
  try {
    await tx.logAuditoria.create({
      data: {
        usuario_id: usuarioId,
        acao,
        tabela,
        registro_id: registroId !== null && registroId !== undefined ? String(registroId) : null,
        dados_antigos: dadosAntigos ? JSON.stringify(dadosAntigos) : null,
        dados_novos: dadosNovos ? JSON.stringify(dadosNovos) : null,
      },
    });
  } catch (err) {
    logger.error("Falha ao gravar log de auditoria", { error: err.message, acao, tabela });
  }
}

module.exports = { logAudit };
