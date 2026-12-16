require("dotenv").config();

const isTest = process.env.NODE_ENV === "test";

if (!process.env.JWT_SECRET && !isTest) {
  throw new Error("JWT_SECRET não definido nas variáveis de ambiente.");
}

module.exports = {
  port: Number(process.env.PORT || 4568),
  nodeEnv: process.env.NODE_ENV || "development",
  isTest,
  jwtSecret: process.env.JWT_SECRET || "test-secret-key-engenharia",
  saltRounds: Number(process.env.SALT_ROUNDS || 10),
  smtp: {
    host: process.env.SMTP_HOST || "smtp.office365.com",
    port: Number(process.env.SMTP_PORT || 587),
    user: process.env.SMTP_USER || "",
    pass: process.env.SMTP_PASS || "",
  },
  appVersion: {
    versionCode: Number(process.env.APP_VERSION_CODE || 1),
    versionName: process.env.APP_VERSION_NAME || "1.0.0",
    releaseNotes: process.env.APP_RELEASE_NOTES || "Versão inicial do aplicativo Engenharia.",
    mandatory: process.env.APP_MANDATORY === "true",
  },
};
