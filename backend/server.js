import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import channelRoutes from "./routes/channelRoutes.js";
import chatRoutes from "./routes/chatRoutes.js";
import { authMiddleware } from "./middleware/auth.js";

dotenv.config();

const app = express();

app.use(cors({ origin: "http://localhost:3221", credentials: true }));
app.use(express.json({ limit: "20mb" })); // large payload for images
app.use(cookieParser());

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.error(err));

app.use("/api/channels", authMiddleware, channelRoutes);
app.use("/api/chats", authMiddleware, chatRoutes);

const PORT = 3222;
app.listen(PORT, "0.0.0.0", () => {
  console.log(`✅ Backend running at http://localhost:${PORT}`);
});
