import "dotenv/config";

import { PlugPlayLogger } from "@craftycodesmith/plug-and-play-logger";
PlugPlayLogger.init({
  dir: "./logs",
  filename: "app.log",
  intercept: true, // Автоматически перехватывать console.log и console.error
});

import express, { type Application } from "express";
import cookieParser from "cookie-parser";
import logger from "morgan";
import { errorHandler } from "./middlewares/errorHandler.js";

import path from "node:path";
import { isSea } from "node:sea";
import { fileURLToPath } from "node:url";

const app: Application = express();

app.use(logger("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use(errorHandler);
let staticDir: string;
// if (isSea()) {
//   staticDir = path.join(__dirname, "..", "front", "dist");
// } else {
//   const __dirname = path.dirname(fileURLToPath(import.meta.url));
//   staticDir = path.join(__dirname, "..", "..", "front", "dist");
// }
staticDir = path.join("..", "front", "dist");
console.log(`staticDir: ${staticDir}`);

app.use(
  express.static(staticDir, {
    maxAge: "7d",
    immutable: true,
  }),
);

// // Явный обработчик для корневого URL (обязательно для Express 5)
// app.get("/", (req, res) => {
//   res.sendFile(path.join(staticDir, "index.html"));
// });

// // ... все API маршруты и express.static ...
// app.get("*splat", (req, res) => {
//   res.sendFile(path.join(staticDir, "index.html"));
// });

// app.use((req, res, next) => {
//   if (req.path.startsWith("/api")) {
//     return next();
//   }
//   res.sendFile(path.join(staticDir, "index.html"));
// });

export default app;
