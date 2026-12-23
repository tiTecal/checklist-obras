const bcrypt = require("bcryptjs");
const prisma = require("../config/prisma");
const env = require("../config/env");
const { AppError } = require("../middlewares/errorHandler");
const { logAudit } = require("../utils/auditLogger");

function createCrudHandlers(modelName, tableName, options = {}) {
  return {
    async getAll(req, res, next) {
      try {
        const where = options.onlyActiveOnMobile && req.isMobile ? { ativo: true } : undefined;
        const items = await prisma[modelName].findMany({
          where,
          ...(options.include ? { include: options.include } : {}),
          ...(options.orderBy ? { orderBy: options.orderBy } : {}),
        });
        return res.json(items);
      } catch (err) {
        return next(err);
      }
    },

    async getById(req, res, next) {
      try {
        const id = Number(req.params.id);
        const item = await prisma[modelName].findUnique({
          where: { id },
          ...(options.include ? { include: options.include } : {}),
        });
        if (!item) return next(new AppError("Registro não encontrado.", 404));
        return res.json(item);
      } catch (err) {
        return next(err);
      }
    },

    async create(req, res, next) {
      try {
        const created = await prisma[modelName].create({ data: req.body });
        await logAudit({
          usuarioId: req.user?.id,
          acao: "INSERT",
          tabela: tableName,
          registroId: created.id,
          dadosNovos: created,
        });
        return res.status(201).json(created);
      } catch (err) {
        return next(err);
      }
    },

    async update(req, res, next) {
      try {
        const id = Number(req.params.id);
        const existing = await prisma[modelName].findUnique({ where: { id } });
        if (!existing) return next(new AppError("Registro não encontrado.", 404));

        const updated = await prisma[modelName].update({
          where: { id },
          data: req.body,
        });
        await logAudit({
          usuarioId: req.user?.id,
          acao: "UPDATE",
          tabela: tableName,
          registroId: id,
          dadosAntigos: existing,
          dadosNovos: updated,
        });
        return res.json(updated);
      } catch (err) {
        return next(err);
      }
    },

    async remove(req, res, next) {
      try {
        const id = Number(req.params.id);
        const existing = await prisma[modelName].findUnique({ where: { id } });
        if (!existing) return next(new AppError("Registro não encontrado.", 404));

        const updated = await prisma[modelName].update({
          where: { id },
          data: { ativo: false },
        });
        await logAudit({
          usuarioId: req.user?.id,
          acao: "DELETE",
          tabela: tableName,
          registroId: id,
          dadosAntigos: existing,
          dadosNovos: updated,
        });
        return res.json(updated);
      } catch (err) {
        return next(err);
      }
    },
  };
}

const filialController = createCrudHandlers("filial", "filiais", { orderBy: { nome: "asc" } });
const contratoController = createCrudHandlers("contrato", "contratos", {
  onlyActiveOnMobile: true,
  orderBy: { numero_contrato: "asc" },
});
const termoController = createCrudHandlers("termoSeguranca", "termos_seguranca", {
  onlyActiveOnMobile: true,
  orderBy: { titulo: "asc" },
});
const categoriaController = createCrudHandlers("categoria", "categorias", {
  onlyActiveOnMobile: true,
  orderBy: { nome: "asc" },
});
const itemController = createCrudHandlers("itemChecklist", "itens_checklist", {
  onlyActiveOnMobile: true,
  include: { categoria: true },
  orderBy: { titulo: "asc" },
});
const emailNotificacaoController = createCrudHandlers("emailNotificacao", "emails_notificacao", {
  orderBy: { nome: "asc" },
});

const qualificacaoBase = createCrudHandlers("qualificacao", "qualificacoes", {
  onlyActiveOnMobile: true,
  orderBy: { nome: "asc" },
});

const qualificacaoController = {
  ...qualificacaoBase,
  async bulkUsuarios(req, res, next) {
    try {
      const { qualificacao_id, usuarios } = req.body;
      await prisma.$transaction(
        usuarios.map((u) =>
          prisma.usuarioQualificacao.upsert({
            where: {
              usuario_id_qualificacao_id: { usuario_id: u.usuario_id, qualificacao_id },
            },
            update: { data_validade: new Date(u.data_validade) },
            create: {
              usuario_id: u.usuario_id,
              qualificacao_id,
              data_validade: new Date(u.data_validade),
            },
          })
        )
      );
<<<<<<< HEAD
      await logAudit({
        usuarioId: req.user?.id,
        acao: "BULK_USUARIOS",
        tabela: "usuario_qualificacoes",
        registroId: qualificacao_id,
        dadosNovos: { count: usuarios.length },
      });
=======
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
      return res.json({ updated: usuarios.length });
    } catch (err) {
      return next(err);
    }
  },
  async bulkObras(req, res, next) {
    try {
      const { qualificacao_id, obras_ids } = req.body;
      await prisma.$transaction(
        obras_ids.map((obra_id) =>
          prisma.obraQualificacao.upsert({
            where: { obra_id_qualificacao_id: { obra_id, qualificacao_id } },
            update: {},
            create: { obra_id, qualificacao_id },
          })
        )
      );
      return res.json({ updated: obras_ids.length });
    } catch (err) {
      return next(err);
    }
  },
<<<<<<< HEAD
  async alertas(req, res, next) {
    try {
      const dias = Math.max(1, Math.min(Number(req.query.dias) || 30, 180));
      const agora = new Date();
      const limite = new Date();
      limite.setDate(limite.getDate() + dias);

      const registros = await prisma.usuarioQualificacao.findMany({
        where: {
          data_validade: { lte: limite },
          usuario: { ativo: true },
          qualificacao: { ativo: true },
        },
        include: {
          usuario: { select: { id: true, nome: true, usuario: true, chapa: true } },
          qualificacao: { select: { id: true, nome: true } },
        },
        orderBy: { data_validade: "asc" },
      });

      const vencidas = registros.filter((r) => new Date(r.data_validade) < agora);
      const vencendo = registros.filter((r) => new Date(r.data_validade) >= agora);

      return res.json({
        dias,
        total: registros.length,
        vencidas,
        vencendo,
      });
    } catch (err) {
      return next(err);
    }
  },
=======
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
};

const userController = {
  async getAll(req, res, next) {
    try {
      const users = await prisma.usuario.findMany({
        select: {
          id: true,
          nome: true,
          usuario: true,
          chapa: true,
<<<<<<< HEAD
          email: true,
=======
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
          tipo_vinculo: true,
          contrato_id: true,
          admin: true,
          aprovador: true,
          sesmt: true,
          relatorio: true,
          ativo: true,
        },
        orderBy: { nome: "asc" },
      });
      return res.json(users);
    } catch (err) {
      return next(err);
    }
  },

  async getByIdentifier(req, res, next) {
    try {
      const { identifier } = req.params;
      const isNumeric = /^\d+$/.test(identifier);
      const user = await prisma.usuario.findFirst({
        where: isNumeric ? { id: Number(identifier) } : { usuario: identifier },
        select: {
          id: true,
          nome: true,
          usuario: true,
          chapa: true,
<<<<<<< HEAD
          email: true,
=======
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
          tipo_vinculo: true,
          contrato_id: true,
          admin: true,
          aprovador: true,
          sesmt: true,
          relatorio: true,
          ativo: true,
          qualificacoes: { include: { qualificacao: true } },
        },
      });
      if (!user) return next(new AppError("Usuário não encontrado.", 404));
      return res.json(user);
    } catch (err) {
      return next(err);
    }
  },

  async create(req, res, next) {
    try {
<<<<<<< HEAD
      const { senha, email, ...rest } = req.body;
      const senha_hash = await bcrypt.hash(senha, env.saltRounds);
      const created = await prisma.usuario.create({
        data: { ...rest, email: email || null, senha_hash },
=======
      const { senha, ...rest } = req.body;
      const senha_hash = await bcrypt.hash(senha, env.saltRounds);
      const created = await prisma.usuario.create({
        data: { ...rest, senha_hash },
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
        select: {
          id: true,
          nome: true,
          usuario: true,
          chapa: true,
<<<<<<< HEAD
          email: true,
=======
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
          tipo_vinculo: true,
          contrato_id: true,
          admin: true,
          aprovador: true,
          sesmt: true,
          relatorio: true,
          ativo: true,
        },
      });
      await logAudit({
        usuarioId: req.user?.id,
        acao: "INSERT",
        tabela: "usuarios",
        registroId: created.id,
        dadosNovos: created,
      });
      return res.status(201).json(created);
    } catch (err) {
      return next(err);
    }
  },

  async update(req, res, next) {
    try {
      const id = Number(req.params.identifier);
      const existing = await prisma.usuario.findUnique({ where: { id } });
      if (!existing) return next(new AppError("Usuário não encontrado.", 404));

<<<<<<< HEAD
      const { senha, email, ...rest } = req.body;
      const data = { ...rest };
      if (email !== undefined) data.email = email || null;
=======
      const { senha, ...rest } = req.body;
      const data = { ...rest };
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
      if (senha) {
        data.senha_hash = await bcrypt.hash(senha, env.saltRounds);
      }

      const updated = await prisma.usuario.update({
        where: { id },
        data,
        select: {
          id: true,
          nome: true,
          usuario: true,
          chapa: true,
<<<<<<< HEAD
          email: true,
=======
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
          tipo_vinculo: true,
          contrato_id: true,
          admin: true,
          aprovador: true,
          sesmt: true,
          relatorio: true,
          ativo: true,
        },
      });
      await logAudit({
        usuarioId: req.user?.id,
        acao: "UPDATE",
        tabela: "usuarios",
        registroId: id,
        dadosNovos: updated,
      });
      return res.json(updated);
    } catch (err) {
      return next(err);
    }
  },

  async remove(req, res, next) {
    try {
      const id = Number(req.params.identifier);
      const updated = await prisma.usuario.update({
        where: { id },
        data: { ativo: false },
        select: { id: true, ativo: true },
      });
      return res.json(updated);
    } catch (err) {
      return next(err);
    }
  },
};

module.exports = {
  filialController,
  contratoController,
  termoController,
  categoriaController,
  itemController,
  emailNotificacaoController,
  qualificacaoController,
  userController,
};
