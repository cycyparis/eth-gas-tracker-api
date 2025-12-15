import cors from "cors";
import dotenv from "dotenv";
import express, { NextFunction, Request, Response } from "express";
import helmet from "helmet";
import swaggerUi from "swagger-ui-express";

import gasRoutes from "./routes/gas.routes";
import rateLimiter from "./middleware/rateLimiter";
import { getHealth } from "./controllers/gas.controller";
import logger from "./utils/logger";
import swaggerDocument from "../swagger.json";

dotenv.config();

const app = express();
const port = Number(process.env.PORT) || 3000;

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(rateLimiter);

// Request logging
app.use((req: Request, res: Response, next: NextFunction) => {
  res.on("finish", () => {
    logger.info(`${req.method} ${req.originalUrl}`, {
      status: res.statusCode,
      ip: req.ip,
    });
  });
  next();
});

app.get("/api/health", getHealth);
app.use("/api", gasRoutes);

app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// Error handler
// eslint-disable-next-line @typescript-eslint/no-unused-vars
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  const status = err.status || 502;
  const message = err.message || "Internal server error";
  logger.error("Unhandled error", { status, message, stack: err.stack });
  res.status(status).json({ error: message });
});

app.listen(port, () => {
  logger.info(`Ethereum Gas Tracker API listening on port ${port}`);
});

process.on("unhandledRejection", (reason) => {
  logger.error("Unhandled Rejection", { reason });
});

process.on("uncaughtException", (error) => {
  logger.error("Uncaught Exception", { error });
  process.exit(1);
});

