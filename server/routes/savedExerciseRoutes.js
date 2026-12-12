import express from "express"
import { getSavedExercises, saveExercise } from "../controllers/savedExerciseController.js"
import protect from "../middleware/authMiddleware.js"

const router = express.Router()

// GET /api/saved-exercises - the logged-in user's saved exercises
router.get("/", protect, getSavedExercises)

// POST /api/saved-exercises/:exerciseId - save an exercise
router.post("/:exerciseId", protect, saveExercise)

export default router
