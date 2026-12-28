const path = require("path");
const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const rateLimit = require("express-rate-limit");
const prisma = require("./config/prisma");
const routes = require("./routes");
const { errorHandler } = require("./middlewares/errorHandler");

const app = express();

const corsOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(",").map((o) => o.trim()).filter(Boolean)
  : "*";

app.use(helmet());
app.use(cors({ origin: corsOrigins }));
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

app.get("/api/health", async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return res.json({ status: "ok", db: "connected" });
  } catch {
    return res.status(503).json({ status: "error", db: "disconnected" });
  }
});

app.use(
  "/api",
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 5000,
    standardHeaders: true,
    legacyHeaders: false,
  })
);

app.use("/downloads", express.static(path.join(__dirname, "..", "public", "downloads")));
app.use("/uploads", express.static(path.join(__dirname, "..", "public", "uploads")));
app.use("/api", routes);

app.use(errorHandler);

module.exports = app;
