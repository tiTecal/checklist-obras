const jwt = require("jsonwebtoken");
const env = require("../config/env");
const { AppError } = require("./errorHandler");

function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return next(new AppError("Token de autenticação não fornecido.", 401));
  }

  const token = authHeader.slice(7).trim();
  try {
    const decoded = jwt.verify(token, env.jwtSecret);
    req.user = decoded;
    req.isMobile = String(req.headers["x-source"] || "").toLowerCase() === "mobile";
    return next();
  } catch {
    return next(new AppError("Token inválido ou expirado.", 401));
  }
}

function requireAdmin(req, res, next) {
  if (!req.user?.admin) {
    return next(new AppError("Acesso restrito a administradores.", 403));
  }
  return next();
}

function requireAprovador(req, res, next) {
  if (!req.user?.aprovador && !req.user?.admin) {
    return next(new AppError("Acesso restrito a gestores/aprovadores.", 403));
  }
  return next();
}

module.exports = {
  authMiddleware,
  requireAdmin,
  requireAprovador,
};
