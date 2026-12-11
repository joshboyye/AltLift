import express from "express"
import { getPreferences, updatePreferences } from "../controllers/preferenceController.js"
import protect from "../middleware/authMiddleware.js"

const router = express.Router()

// Get authenticated user's preferences
router.get("/", protect, getPreferences)

// Create or update authenticated user's preferences
router.put("/", protect, updatePreferences)

export default router;