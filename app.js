import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import { errorHandler } from "./middlewares/errorMiddleware.js";
import organizationRoutes from "./routes/organizationRoutes.js";
import ticketRoutes from "./routes/ticketRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import analyticsRoutes from "./routes/analyticsRoutes.js";





const app = express();

//root route
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Support Intelligence API is running 🚀"
  });
});

//favicon route
app.get("/favicon.ico", (req, res) => {
  res.status(204).end();
});

// Security Headers
app.use(helmet());

// Rate Limiting
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100
  })
);

// Logging
if (process.env.NODE_ENV !== "production") {
  app.use(morgan("dev"));
}

// Body Parser
app.use(express.json({ limit: "10kb" }));

// CORS
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "*",
    credentials: true
  })
);

// Health Check
app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "OK" });
});

// Routes
app.use("/api/organizations", organizationRoutes);
app.use("/api/tickets", ticketRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/analytics", analyticsRoutes);
// Error Handling
app.use(errorHandler);

export default app;