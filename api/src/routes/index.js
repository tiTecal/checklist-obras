const express = require("express");
const { authMiddleware, requireAdmin, requireAprovador } = require("../middlewares/authMiddleware");
const validateRequest = require("../middlewares/validateRequest");
const schemas = require("../schemas");
const versionController = require("../controllers/versionController");
const auditoriaController = require("../controllers/auditoriaController");
const {
  filialController,
  contratoController,
  termoController,
  categoriaController,
  itemController,
  emailNotificacaoController,
  qualificacaoController,
  userController,
} = require("../controllers/crudControllers");
const {
  authController,
  tipoObraController,
  modeloController,
  obraController,
  vistoriaController,
} = require("../controllers/domainControllers");

const router = express.Router();

// Rotas públicas
router.post("/auth/login", validateRequest({ body: schemas.loginSchema }), authController.login);
router.get("/app/version", versionController.getLatestVersion);

// Todas as rotas abaixo exigem JWT
router.use(authMiddleware);

router.post("/auth/change-password", validateRequest({ body: schemas.changePasswordSchema }), authController.changePassword);

function registerCrud(path, controller, bodySchema, writeMiddleware = requireAdmin) {
  router.get(path, controller.getAll);
  router.get(`${path}/:id`, validateRequest({ params: schemas.idParamSchema }), controller.getById);
  router.post(path, writeMiddleware, validateRequest({ body: bodySchema }), controller.create);
  router.put(
    `${path}/:id`,
    writeMiddleware,
    validateRequest({ params: schemas.idParamSchema, body: bodySchema.partial() }),
    controller.update
  );
  router.delete(`${path}/:id`, writeMiddleware, validateRequest({ params: schemas.idParamSchema }), controller.remove);
}

registerCrud("/filiais", filialController, schemas.filialSchema);
registerCrud("/contratos", contratoController, schemas.contratoSchema);
registerCrud("/termos", termoController, schemas.termoSchema);
registerCrud("/categorias", categoriaController, schemas.categoriaSchema);
registerCrud("/itens", itemController, schemas.itemSchema);
registerCrud("/emails-notificacao", emailNotificacaoController, schemas.emailNotificacaoSchema);

// Qualificações + associação em lote (escrita restrita a administradores)
router.get("/qualificacoes/alertas", qualificacaoController.alertas);
router.post(
  "/qualificacoes/bulk-usuarios",
  requireAdmin,
  validateRequest({ body: schemas.bulkUsuariosSchema }),
  qualificacaoController.bulkUsuarios
);
router.post(
  "/qualificacoes/bulk-obras",
  requireAdmin,
  validateRequest({ body: schemas.bulkObrasSchema }),
  qualificacaoController.bulkObras
);
registerCrud("/qualificacoes", qualificacaoController, schemas.qualificacaoSchema);

// Usuários (escrita restrita a administradores)
router.get("/usuarios", requireAdmin, userController.getAll);
router.get("/usuarios/:identifier", requireAdmin, userController.getByIdentifier);
router.post("/usuarios", requireAdmin, validateRequest({ body: schemas.createUsuarioSchema }), userController.create);
router.put(
  "/usuarios/:identifier",
  requireAdmin,
  validateRequest({ body: schemas.updateUsuarioSchema }),
  userController.update
);
router.delete("/usuarios/:identifier", requireAdmin, userController.remove);

// Tipos de Obra (escrita restrita a administradores)
registerCrud("/tipos-obra", tipoObraController, schemas.tipoObraSchema);

// Modelos de Checklist (com versionamento)
router.get("/modelos-checklist", modeloController.getAll);
router.get("/modelos-checklist/:id", validateRequest({ params: schemas.idParamSchema }), modeloController.getById);
router.post(
  "/modelos-checklist",
  requireAdmin,
  validateRequest({ body: schemas.modeloChecklistSchema }),
  modeloController.create
);
router.put(
  "/modelos-checklist/:id",
  requireAdmin,
  validateRequest({ params: schemas.idParamSchema, body: schemas.modeloChecklistSchema.partial() }),
  modeloController.update
);
router.post(
  "/modelos-checklist/:id/itens",
  requireAdmin,
  validateRequest({ params: schemas.idParamSchema, body: schemas.modeloItensSchema }),
  modeloController.replaceItens
);
router.post(
  "/modelos-checklist/:id/version",
  requireAdmin,
  validateRequest({ params: schemas.idParamSchema }),
  modeloController.createVersion
);
router.post(
  "/modelos-checklist/:id/confirmar",
  requireAdmin,
  validateRequest({ params: schemas.idParamSchema }),
  modeloController.confirmVersion
);

// Obras (com versionamento)
router.get("/obras", obraController.getAll);
router.get("/obras/:id", validateRequest({ params: schemas.idParamSchema }), obraController.getById);
router.post("/obras", requireAdmin, validateRequest({ body: schemas.obraSchema }), obraController.create);
router.put(
  "/obras/:id",
  requireAdmin,
  validateRequest({ params: schemas.idParamSchema, body: schemas.obraSchema.partial() }),
  obraController.update
);
router.post(
  "/obras/:id/version",
  requireAdmin,
  validateRequest({ params: schemas.idParamSchema }),
  obraController.createVersion
);
router.post(
  "/obras/:id/confirmar",
  requireAdmin,
  validateRequest({ params: schemas.idParamSchema }),
  obraController.confirmVersion
);

// Vistorias
router.get("/vistorias", vistoriaController.getAll);
router.get("/vistorias/:id/historico", validateRequest({ params: schemas.idParamSchema }), vistoriaController.getHistorico);
router.get("/vistorias/:id", validateRequest({ params: schemas.idParamSchema }), vistoriaController.getById);
router.post("/vistorias", validateRequest({ body: schemas.createVistoriaSchema }), vistoriaController.create);
router.post(
  "/vistorias/:id/status",
  requireAprovador,
  validateRequest({ params: schemas.idParamSchema, body: schemas.updateVistoriaStatusSchema }),
  vistoriaController.updateStatus
);
router.post(
  "/vistorias/obra/:obraId/etapa/:etapaId/status",
  requireAprovador,
  validateRequest({ body: schemas.updateVistoriaStatusSchema }),
  vistoriaController.updateBatchStatus
);

// Auditoria
router.get("/auditoria", requireAprovador, auditoriaController.getAll);
router.post(
  "/auditoria/unauthorized",
  validateRequest({ body: schemas.unauthorizedAuditSchema }),
  auditoriaController.reportUnauthorized
);

module.exports = router;
