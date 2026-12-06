import express from "express";
import cors from "cors";
import "dotenv/config";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";
import helmet from "helmet";

import connectDB from "./configs/db.js";
import authRoutes from "./routes/authRoutes.js";

const app = express();
const PORT = process.env.PORT || 5000;

connectDB();

app.use(
  cors({
    origin: process.env.CORS_ORIGIN,
    credentials: true,
  }),
);


const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // 20 requests per IP in that time
  message: { success: false, message: "Too many attempts, try again later." },
});

app.use(express.json());
app.use(cookieParser());
app.use(helmet());

app.use("/api/auth", authLimiter, authRoutes);

app.get("/", (req, res) => {
  res.send("Server running...");
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
