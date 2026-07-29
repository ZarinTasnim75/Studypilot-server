import 'dotenv/config'; 
import express from "express";
import cors from "cors";
import enrollmentRouter from './routes/enrollment.js';
import { toNodeHandler } from "better-auth/node";
import { auth } from "./lib/auth.js";
import userRouter from './routes/user.js';
import aiRouter from './routes/ai.js';

const app = express();
const PORT = process.env.PORT || 5000;
app.set('trust proxy', 1);

app.use(
  cors({
    origin: process.env.CLIENT_URL || "https://studypilot-client-orpin.vercel.app",
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Cookie'],
  })
);

app.all("/api/auth/*path", toNodeHandler(auth));
app.use(express.json());

app.use('/api/enrollments', enrollmentRouter);
app.use('/api/users', userRouter);
app.use('/api/ai', aiRouter);

app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "OK", message: "Server is running smoothly" });
});

app.get("/", (req, res) => {
  res.status(200).json({ message: "StudyPilot API is running 🚀" });
});

app.listen(PORT, () => {
  console.log(`🚀 Express Auth Server running on http://localhost:${PORT}`);
});