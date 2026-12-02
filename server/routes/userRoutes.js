import express from "express"
import { registerUser, loginUser, getUsers } from "../controllers/userController.js"

const router = express.Router()

// POST /api/users/register - register a new user
router.post("/register", registerUser)

// POST /api/users/login - log in an existing user
router.post("/login", loginUser)

// GET /api/users - retrieve users (development/testing only)
router.get("/", getUsers)

export default router