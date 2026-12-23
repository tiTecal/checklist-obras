const AuthService = require("../services/AuthService");
const TipoObraService = require("../services/TipoObraService");
const ModeloService = require("../services/ModeloService");
const ObraService = require("../services/ObraService");
const VistoriaService = require("../services/VistoriaService");

const authController = {
  async login(req, res, next) {
    try {
      const result = await AuthService.login(req.body);
      return res.json(result);
    } catch (err) {
      return next(err);
    }
  },
<<<<<<< HEAD
  async changePassword(req, res, next) {
    try {
      const result = await AuthService.changePassword(req.user.id, req.body);
      return res.json(result);
    } catch (err) {
      return next(err);
    }
  },
=======
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
};

const tipoObraController = {
  async getAll(req, res, next) {
    try {
      return res.json(await TipoObraService.getAll(req.isMobile));
    } catch (err) {
      return next(err);
    }
  },
  async getById(req, res, next) {
    try {
      return res.json(await TipoObraService.getById(req.params.id));
    } catch (err) {
      return next(err);
    }
  },
  async create(req, res, next) {
    try {
      return res.status(201).json(await TipoObraService.create(req.body, req.user.id));
    } catch (err) {
      return next(err);
    }
  },
  async update(req, res, next) {
    try {
      return res.json(await TipoObraService.update(req.params.id, req.body, req.user.id));
    } catch (err) {
      return next(err);
    }
  },
  async remove(req, res, next) {
    try {
      return res.json(await TipoObraService.remove(req.params.id, req.user.id));
    } catch (err) {
      return next(err);
    }
  },
};

const modeloController = {
  async getAll(req, res, next) {
    try {
      return res.json(await ModeloService.getAll(req.isMobile));
    } catch (err) {
      return next(err);
    }
  },
  async getById(req, res, next) {
    try {
      return res.json(await ModeloService.getById(req.params.id));
    } catch (err) {
      return next(err);
    }
  },
  async create(req, res, next) {
    try {
      return res.status(201).json(await ModeloService.create(req.body, req.user.id));
    } catch (err) {
      return next(err);
    }
  },
  async update(req, res, next) {
    try {
      return res.json(await ModeloService.update(req.params.id, req.body, req.user.id));
    } catch (err) {
      return next(err);
    }
  },
  async replaceItens(req, res, next) {
    try {
      return res.json(await ModeloService.replaceItens(req.params.id, req.body.itens, req.user.id));
    } catch (err) {
      return next(err);
    }
  },
  async createVersion(req, res, next) {
    try {
      return res.status(201).json(await ModeloService.createVersion(req.params.id, req.user.id));
    } catch (err) {
      return next(err);
    }
  },
  async confirmVersion(req, res, next) {
    try {
      return res.json(await ModeloService.confirmVersion(req.params.id, req.user.id));
    } catch (err) {
      return next(err);
    }
  },
};

const obraController = {
  async getAll(req, res, next) {
    try {
      return res.json(await ObraService.getAll(req.user, req.isMobile));
    } catch (err) {
      return next(err);
    }
  },
  async getById(req, res, next) {
    try {
      return res.json(await ObraService.getById(req.params.id, req.user));
    } catch (err) {
      return next(err);
    }
  },
  async create(req, res, next) {
    try {
      return res.status(201).json(await ObraService.create(req.body, req.user.id));
    } catch (err) {
      return next(err);
    }
  },
  async update(req, res, next) {
    try {
      return res.json(await ObraService.update(req.params.id, req.body, req.user.id, req.user));
    } catch (err) {
      return next(err);
    }
  },
  async createVersion(req, res, next) {
    try {
      return res.status(201).json(await ObraService.createVersion(req.params.id, req.user.id, req.user));
    } catch (err) {
      return next(err);
    }
  },
  async confirmVersion(req, res, next) {
    try {
      return res.json(await ObraService.confirmVersion(req.params.id, req.user.id, req.user));
    } catch (err) {
      return next(err);
    }
  },
};

const vistoriaController = {
  async create(req, res, next) {
    try {
      const result = await VistoriaService.create(req.body, req.user);
      return res.status(result.idempotency ? 200 : 201).json(result);
    } catch (err) {
      return next(err);
    }
  },
  async getAll(req, res, next) {
    try {
      return res.json(await VistoriaService.getAll(req.query, req.user));
    } catch (err) {
      return next(err);
    }
  },
  async getById(req, res, next) {
    try {
      return res.json(await VistoriaService.getById(req.params.id, req.user));
    } catch (err) {
      return next(err);
    }
  },
  async updateStatus(req, res, next) {
    try {
      return res.json(await VistoriaService.updateStatus(req.params.id, req.body, req.user));
    } catch (err) {
      return next(err);
    }
  },
  async updateBatchStatus(req, res, next) {
    try {
      const { obraId, etapaId } = req.params;
      return res.json(await VistoriaService.updateBatchStatus(obraId, etapaId, req.body, req.user));
    } catch (err) {
      return next(err);
    }
  },
<<<<<<< HEAD
  async getHistorico(req, res, next) {
    try {
      return res.json(await VistoriaService.getHistorico(req.params.id, req.user));
    } catch (err) {
      return next(err);
    }
  },
=======
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
};

module.exports = {
  authController,
  tipoObraController,
  modeloController,
  obraController,
  vistoriaController,
};
