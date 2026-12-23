const path = require("path");
const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const rateLimit = require("express-rate-limit");
<<<<<<< HEAD
const prisma = require("./config/prisma");
=======
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
const routes = require("./routes");
const { errorHandler } = require("./middlewares/errorHandler");

const app = express();

<<<<<<< HEAD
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

=======
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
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
<<<<<<< HEAD
app.use("/uploads", express.static(path.join(__dirname, "..", "public", "uploads")));
=======
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
app.use("/api", routes);

app.use(errorHandler);

module.exports = app;
