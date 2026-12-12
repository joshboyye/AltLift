import express from "express"
import {
    getSavedExercises,
    saveExercise,
    removeSavedExercise
} from "../controllers/savedExerciseController.js"
import protect from "../middleware/authMiddleware.js"

const router = express.Router()

// GET /api/saved-exercises - the logged-in user's saved exercises
router.get("/", protect, getSavedExercises)

// POST /api/saved-exercises/:exerciseId - save an exercise
router.post("/:exerciseId", protect, saveExercise)

// DELETE /api/saved-exercises/:exerciseId - unsave an exercise
router.delete("/:exerciseId", protect, removeSavedExercise)

export default router
