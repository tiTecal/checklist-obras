const winston = require("winston");
const env = require("../config/env");

const logger = winston.createLogger({
  level: env.isTest ? "error" : "info",
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  transports: [
    new winston.transports.Console({
      silent: env.isTest,
    }),
  ],
});

module.exports = logger;
