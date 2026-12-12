
import express from "express";
import dotenv from "dotenv";
import mongoose from "mongoose";
import ConnectDb from "./config/ConnectDb.js";
import cookieParser from "cookie-parser";
import cors from "cors";
import authRouter from "./routes/auth.route.js";
import userRouter from "./routes/user.route.js";

dotenv.config();

const app = express();

// 1. Log every incoming request, including OPTIONS preflight
app.use((req, res, next) => {
  console.log("-----------------------------------");
  console.log("REQUEST:", req.method, req.originalUrl);
  console.log("ORIGIN:", req.headers.origin);
  next();
});

app.use(express.json());
app.use(cookieParser());

// 2. Allowed frontend origins
const allowedOrigins = [
  "http://localhost:5173",
  "https://interview-iq-sable-three.vercel.app",
];

console.log("CORS_CONFIG_VERSION: production-fix-2");
console.log("ALLOWED ORIGINS:", allowedOrigins);

// 3. CORS middleware
app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);

// 4. API routes
app.use("/api/auth", authRouter);
app.use("/api/user", userRouter);

// 5. Start server
const PORT = process.env.PORT || 8080;

app.listen(PORT, () => {
  console.log(`Server is listening on ${PORT}`);
  ConnectDb();
});
