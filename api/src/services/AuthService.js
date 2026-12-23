const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const prisma = require("../config/prisma");
const env = require("../config/env");
const { AppError } = require("../middlewares/errorHandler");
<<<<<<< HEAD
const { logAudit } = require("../utils/auditLogger");
=======
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd

async function login({ identificador, senha, origem = "web" }) {
  const user = await prisma.usuario.findFirst({
    where: {
      ativo: true,
      OR: [{ usuario: identificador }, { chapa: identificador }],
    },
    include: {
      qualificacoes: {
        where: { data_validade: { gte: new Date() } },
        include: { qualificacao: true },
      },
    },
  });

  if (!user) {
    throw new AppError("Credenciais inválidas.", 401);
  }

  const isHashed = user.senha_hash.startsWith("$2a$") || user.senha_hash.startsWith("$2b$");
  let validPassword = false;

  if (isHashed) {
    validPassword = await bcrypt.compare(senha, user.senha_hash);
  } else {
    validPassword = senha === user.senha_hash;
    if (validPassword) {
      // Migração transparente de senha legada para hash bcryptjs
      const newHash = await bcrypt.hash(senha, env.saltRounds);
      await prisma.usuario
        .update({ where: { id: user.id }, data: { senha_hash: newHash } })
        .catch(() => {});
    }
  }

  if (!validPassword) {
    throw new AppError("Credenciais inválidas.", 401);
  }

  const payload = {
    id: user.id,
    nome: user.nome,
    usuario: user.usuario,
    chapa: user.chapa,
    tipo_vinculo: user.tipo_vinculo,
    contrato_id: user.contrato_id,
    admin: user.admin,
    aprovador: user.aprovador,
    sesmt: user.sesmt,
    relatorio: user.relatorio,
  };

  const expiresIn = origem === "mobile" ? "10y" : "1h";
  const token = jwt.sign(payload, env.jwtSecret, { expiresIn });

  return {
    token,
    user: {
      ...payload,
      qualificacoes: user.qualificacoes.map((uq) => ({
        id: uq.qualificacao_id,
        nome: uq.qualificacao?.nome,
        data_validade: uq.data_validade,
      })),
    },
  };
}

<<<<<<< HEAD
async function changePassword(userId, { senha_atual, nova_senha }) {
  const user = await prisma.usuario.findUnique({ where: { id: userId } });
  if (!user || !user.ativo) {
    throw new AppError("Usuário não encontrado.", 404);
  }

  const isHashed = user.senha_hash.startsWith("$2a$") || user.senha_hash.startsWith("$2b$");
  const validCurrent = isHashed
    ? await bcrypt.compare(senha_atual, user.senha_hash)
    : senha_atual === user.senha_hash;

  if (!validCurrent) {
    throw new AppError("Senha atual incorreta.", 400);
  }

  const newHash = await bcrypt.hash(nova_senha, env.saltRounds);
  await prisma.usuario.update({
    where: { id: user.id },
    data: { senha_hash: newHash },
  });

  await logAudit({
    usuarioId: user.id,
    acao: "CHANGE_PASSWORD",
    tabela: "usuarios",
    registroId: user.id,
    dadosNovos: { usuario: user.usuario },
  });

  return { updated: true };
}

module.exports = { login, changePassword };
=======
module.exports = { login };
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
