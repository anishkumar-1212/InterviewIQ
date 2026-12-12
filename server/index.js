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

app.use(express.json());
app.use(cookieParser());

const allowedOrigins = [
  "http://localhost:5173",
  "https://interview-iq-sable-three.vercel.app",
];
console.log("CORS_CONFIG_VERSION: production-fix-2");
console.log("ALLOWED ORIGINS:", allowedOrigins);

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  }),
);

app.use("/api/auth", authRouter);
app.use("/api/user", userRouter);

const PORT = process.env.PORT || 8080;

app.listen(PORT, () => {
  console.log(`server is listening on ${PORT}`);
  ConnectDb();
});
