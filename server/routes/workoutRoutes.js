import express from "express";

import {
  getWorkouts,
  saveWorkout,
  deleteWorkout,
  renameWorkout,
} from "../controllers/workoutController.js";

import protect from "../middleware/authMiddleware.js";

const router = express.Router();

// Get all saved workouts
router.get("/", protect, getWorkouts);

// Save a new workout
router.post("/", protect, saveWorkout);

// Delete an esxisting workout
router.delete("/:routineName", protect, deleteWorkout);

//Rename workout
router.put("/:routineName", protect, renameWorkout);

export default router;
