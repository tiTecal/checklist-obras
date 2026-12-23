const nodemailer = require("nodemailer");
const env = require("../config/env");
const prisma = require("../config/prisma");
const logger = require("../utils/logger");

function createTransporter() {
  if (!env.smtp.user || !env.smtp.pass) {
    return null;
  }
  return nodemailer.createTransport({
    host: env.smtp.host,
    port: env.smtp.port,
    secure: false,
    auth: {
      user: env.smtp.user,
      pass: env.smtp.pass,
    },
    tls: { rejectUnauthorized: false },
  });
}

async function getNotificationRecipients(obraId = null) {
  const notificacoes = await prisma.emailNotificacao.findMany({
    where: { ativo: true },
    select: { email: true },
  });

  const emails = new Set(notificacoes.map((n) => n.email));

  if (obraId) {
    const aprovadores = await prisma.obraUsuarioAprovador.findMany({
      where: { obra_id: obraId },
      include: { usuario: true },
    });
    for (const item of aprovadores) {
<<<<<<< HEAD
      const targetEmail =
        item.usuario?.email ||
        (item.usuario?.usuario && item.usuario.usuario.includes("@") ? item.usuario.usuario : null);
      if (targetEmail) {
        emails.add(targetEmail);
=======
      if (item.usuario?.usuario && item.usuario.usuario.includes("@")) {
        emails.add(item.usuario.usuario);
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
      }
    }
  }

  return Array.from(emails);
}

async function sendMailSafe({ to, subject, text, html }) {
  if (!to || to.length === 0) return;

  const transporter = createTransporter();
  if (!transporter) {
    logger.info("SMTP não configurado; e-mail simulado.", { to, subject });
    return;
  }

  try {
    await transporter.sendMail({
      from: env.smtp.user,
      to: to.join(", "),
      subject,
      text,
      html,
    });
  } catch (err) {
    logger.error("Erro ao enviar e-mail de alerta", { error: err.message, subject });
  }
}

async function sendRefusedAlert({ vistoria, obra, usuario }) {
  const to = await getNotificationRecipients(obra?.id);
  const subject = `[TECAL Engenharia] Vistoria Recusada — Obra ${obra?.codigo || vistoria.obra_codigo}`;
  const text = `O colaborador ${usuario?.nome || vistoria.usuario_id} recusou a vistoria na obra ${obra?.nome || vistoria.obra_codigo}.\nMotivo: ${vistoria.motivo_recusa || "Não informado"}`;
  await sendMailSafe({ to, subject, text });
}

async function sendUnauthorizedAlert({ obraId, usuario, tipoEvento, motivo }) {
  const to = await getNotificationRecipients(obraId);
  const subject = `[TECAL Engenharia] Alerta de Segurança (${tipoEvento})`;
  const text = `Usuário: ${usuario?.nome || usuario?.id}\nEvento: ${tipoEvento}\nObra ID: ${obraId || "N/A"}\nMotivo: ${motivo}`;
  await sendMailSafe({ to, subject, text });
}

<<<<<<< HEAD
async function sendRejectedAlert({ vistoria, obra, motivoReprovacao, revisor }) {
  const to = await getNotificationRecipients(obra?.id);
  const targetEmail =
    vistoria?.usuario?.email ||
    (vistoria?.usuario?.usuario && vistoria.usuario.usuario.includes("@") ? vistoria.usuario.usuario : null);
  if (targetEmail && !to.includes(targetEmail)) {
    to.push(targetEmail);
  }
  const subject = `[TECAL Engenharia] Vistoria Reprovada — Obra ${obra?.codigo || vistoria.obra_codigo}`;
  const text = `A vistoria #${vistoria.id} da obra ${obra?.nome || vistoria.obra_codigo} foi reprovada por ${revisor?.nome || revisor?.usuario || "Revisor"}.\nMotivo: ${motivoReprovacao || "Não informado"}`;
  await sendMailSafe({ to, subject, text });
}

module.exports = {
  sendRefusedAlert,
  sendUnauthorizedAlert,
  sendRejectedAlert,
=======
module.exports = {
  sendRefusedAlert,
  sendUnauthorizedAlert,
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
};
