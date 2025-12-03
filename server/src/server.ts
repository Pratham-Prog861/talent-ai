import dotenv from "dotenv";
dotenv.config();

import app from "./app";
import net from "net";
import { connectDatabase } from "./config/database";
import { logger } from "./utils/logger";

const BASE_PORT = Number(process.env.PORT) || 5000;
const FORCE_PORT =
  String(process.env.FORCE_PORT || "").toLowerCase() === "true";

const getAvailablePort = async (startPort: number): Promise<number> => {
  let port = startPort;
  while (true) {
    const isFree = await new Promise<boolean>((resolve) => {
      const tester = net.createServer();

      tester.once("error", (err: NodeJS.ErrnoException) => {
        if (err.code === "EADDRINUSE") {
          resolve(false);
        } else {
          resolve(false);
        }
      });

      tester.once("listening", () => {
        tester.close(() => resolve(true));
      });

      // Bind without specifying host to mirror Express's default behavior
      tester.listen(port);
    });

    if (isFree) return port;
    port += 1; // try next port
  }
};

const startServer = async (): Promise<void> => {
  try {
    // Connect to database
    await connectDatabase();

    const PORT = FORCE_PORT ? BASE_PORT : await getAvailablePort(BASE_PORT);

    // Start server on chosen port
    app.listen(PORT, () => {
      logger.info(`🚀 Server running on port ${PORT}`);
      logger.info(`📝 Environment: ${process.env.NODE_ENV || "development"}`);
      logger.info(`🌐 API: http://localhost:${PORT}/api`);
    });
  } catch (error) {
    logger.error("Failed to start server:", error);
    process.exit(1);
  }
};

// Handle unhandled promise rejections
process.on("unhandledRejection", (reason: Error) => {
  logger.error("Unhandled Rejection:", reason);
  process.exit(1);
});

// Handle uncaught exceptions
process.on("uncaughtException", (error: Error) => {
  logger.error("Uncaught Exception:", error);
  process.exit(1);
});

// Graceful shutdown
process.on("SIGTERM", () => {
  logger.info("SIGTERM received. Shutting down gracefully...");
  process.exit(0);
});

startServer();
