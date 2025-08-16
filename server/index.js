import "dotenv/config";
import express from "express";
import morgan from "morgan";
import cors from "cors";
import { connectDB } from "./db.js";
import authRoutes from "./routes/auth.js";
import taskRoutes from "./routes/tasks.js";

const app = express();

app.use(morgan("dev"));
app.use(express.json());

const allowedOrigin = process.env.CORS_ORIGIN || "http://localhost:5173";
app.use(cors({ origin: allowedOrigin, credentials: true }));

app.get("/", (_, res) => res.json({ ok: true, name: "Task Manager API" }));

app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);

const start = async () => {
  await connectDB(process.env.MONGODB_URI);
  const port = process.env.PORT || 4000;
  app.listen(port, () => console.log(`API on http://localhost:${port}`));
};

start();
