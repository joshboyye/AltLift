import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import exerciseRoutes from "./routes/exerciseRoutes.js";
import profileRoutes from "./routes/profileRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import preferenceRoutes from "./routes/preferenceRoutes.js";
import workoutRoutes from "./routes/workoutRoutes.js";
import savedExerciseRoutes from "./routes/savedExerciseRoutes.js";
import sessionRoutes from "./routes/sessionRoutes.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

let dbReady = null;

app.use(async (req, res, next) => {
  try {
    dbReady = dbReady || mongoose.connect(process.env.MONGO_URI);
    await dbReady;
    next();
  } catch (error) {
    dbReady = null;
    console.error("DB connection failed:", error.message);
    res.status(500).json({ error: "Database connection failed" });
  }
});

app.use("/api/exercises", exerciseRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/users", userRoutes);
app.use("/api/preferences", preferenceRoutes);
app.use("/api/workouts", workoutRoutes);
app.use("/api/sessions", sessionRoutes);
app.use("/api/saved-exercises", savedExerciseRoutes);
app.get("/api/health", (req, res) => res.json({ ok: true }));

if (!process.env.VERCEL) {
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => console.log(`API running on ${PORT}`));
}

// async function startServer() {
//   try {
//     if (!process.env.JWT_SECRET) {
//       throw new Error("JWT_SECRET is missing from .env");
//     }

//     if (!process.env.MONGO_URI) {
//       throw new Error("MONGO_URI is missing from .env");
//     }

//     await mongoose.connect(process.env.MONGO_URI);
//     console.log("Connected to MongoDB Atlas");

//     app.listen(PORT, () => {
//       console.log(`API running on ${PORT}`);
//     });
//   } catch (error) {
//     console.error("Startup failed:", error.message);
//   }
// }

// startServer();

export default app;
