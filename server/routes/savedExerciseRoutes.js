import express from "express"
import { getSavedExercises } from "../controllers/savedExerciseController.js"
import protect from "../middleware/authMiddleware.js"

const router = express.Router()

// GET /api/saved-exercises - the logged-in user's saved exercises
router.get("/", protect, getSavedExercises)

export default router
