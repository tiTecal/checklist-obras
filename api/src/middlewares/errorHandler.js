const logger = require("../utils/logger");

class AppError extends Error {
  constructor(message, statusCode = 400, details = null) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
  }
}

function errorHandler(err, req, res, _next) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      error: err.message,
      ...(err.details ? { details: err.details } : {}),
    });
  }

  if (err?.code === "P2002") {
    return res.status(409).json({
      error: "Registro duplicado: já existe um item com os mesmos dados únicos.",
    });
  }

  if (err?.code === "P2025") {
    return res.status(404).json({
      error: "Registro não encontrado.",
    });
  }

  logger.error("Erro interno não tratado", {
    message: err.message,
    stack: err.stack,
    path: req.originalUrl,
    method: req.method,
  });

  return res.status(500).json({
    error: "Erro interno do servidor.",
  });
}

module.exports = {
  AppError,
  errorHandler,
};
