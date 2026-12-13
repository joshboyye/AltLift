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

const app = express();
app.use(cors());
app.use(express.json());
app.use("/api/exercises", exerciseRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/users", userRoutes);
app.use("/api/preferences", preferenceRoutes);
app.use("/api/workouts", workoutRoutes);
app.use("/api/sessions", sessionRoutes);
app.use("/api/saved-exercises", savedExerciseRoutes);

//For testing purposes
dotenv.config();

app.get("/api/health", (req, res) => res.json({ ok: true }));

const PORT = process.env.PORT || 5000;

/* mongoose.connect(process.env.MONGO_URI)
  .then(() => app.listen(PORT, () => console.log(`API running on ${PORT}`)))
  .catch(err => console.error(err))
*/

//For testing purposes
console.log("MONGO_URI loaded:", Boolean(process.env.MONGO_URI));

async function startServer() {
  try {
    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is missing from .env");
    }

    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is missing from .env");
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB Atlas");

    app.listen(PORT, () => {
      console.log(`API running on ${PORT}`);
    });
  } catch (error) {
    console.error("Startup failed:", error.message);
  }
}

startServer();
