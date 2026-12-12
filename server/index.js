import express from "express";
import dotenv from "dotenv";
import mongoose from "mongoose";
import ConnectDb from "./config/ConnectDb.js";
import cookieParser from "cookie-parser";
import cors from "cors";
import authRouter from "./routes/auth.route.js";
import userRouter from "./routes/user.route.js";
import interviewRouter from "./routes/interview.route.js";

dotenv.config();

const app = express();
app.use(express.json());
app.use(cookieParser());

// 2. Allowed frontend origins
const allowedOrigins = [
  "http://localhost:5173",
  "https://interview-iq-sable-three.vercel.app",
];
// 3. CORS middleware
app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  }),
);

// 4. API routes
app.use("/api/auth", authRouter);
app.use("/api/user", userRouter);
app.use("/api/interview",interviewRouter)

// 5. Start server
const PORT = process.env.PORT || 8080;

app.listen(PORT, () => {
  console.log(`Server is listening on ${PORT}`);
  ConnectDb();
});
