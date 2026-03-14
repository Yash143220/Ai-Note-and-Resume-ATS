require("dotenv").config();
const app = require("./app");
const connectDB = require("./config/db");

const BASE_PORT = Number(process.env.PORT || 5000);
const MAX_PORT_ATTEMPTS = 10;

process.on("unhandledRejection", (reason) => {
  console.error("Unhandled promise rejection:", reason);
});

process.on("uncaughtException", (error) => {
  console.error("Uncaught exception:", error);
});

const listenWithFallback = (startPort) =>
  new Promise((resolve, reject) => {
    const tryListen = (port, attempt) => {
      const server = app
        .listen(port, () => {
          console.log(`StudyForge backend running on port ${port}`);
          resolve(server);
        })
        .on("error", (error) => {
          if (error.code === "EADDRINUSE" && attempt < MAX_PORT_ATTEMPTS) {
            console.warn(`Port ${port} is in use. Retrying on port ${port + 1}...`);
            return tryListen(port + 1, attempt + 1);
          }
          reject(error);
        });
    };

    tryListen(startPort, 1);
  });

const startServer = async () => {
  await connectDB();
  await listenWithFallback(BASE_PORT);
};

startServer().catch((error) => {
  console.error("Failed to start backend", error.message);
  process.exit(1);
});
