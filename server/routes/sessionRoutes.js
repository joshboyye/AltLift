import express from "express";

import {
  getWorkouts,
  createWorkout,
  updateWorkout,
  deleteWorkout,
} from "../controllers/workoutController.js";

import protect from "../middleware/authMiddleware.js";

const router = express.Router();

// Get all saved workouts
router.get("/", protect, getWorkouts);

// Save a new workout
router.post("/", protect, createWorkout);

// Update an existing workout
router.put("/:id", protect, updateWorkout);

// Delete an esxisting workout
router.delete("/:id", protect, deleteWorkout);

export default router;
