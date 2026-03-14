const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

const authRoutes = require("./routes/authRoutes");
const materialRoutes = require("./routes/materialRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const atsRoutes = require("./routes/atsRoutes");
const { errorHandler, notFound } = require("./middleware/errorHandler");

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);

      const configured = process.env.CLIENT_URL;
      if (configured && origin === configured) return callback(null, true);

      const isLocalhost = /^https?:\/\/localhost:\d+$/i.test(origin);
      if (isLocalhost) return callback(null, true);

      return callback(new Error("CORS: origin not allowed"));
    },
    credentials: true
  })
);
app.use(express.json({ limit: "8mb" }));

app.use(
  "/api",
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 300,
    standardHeaders: true
  })
);

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, app: "ScholarNox" });
});

app.use("/api/auth", authRoutes);
app.use("/api/materials", materialRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/ats", atsRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
