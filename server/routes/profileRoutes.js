import express from "express";
import protect from "../middleware/authMiddleware.js";
import {getProfile, getAllProfiles, upsertProfile} from "../controllers/profileController.js";

const router = express.Router();

router.use(protect);

// GET /api/profile Fetch saved profile
router.get("/", getProfile);

// GEt /api/profile/all Fetch all saved profiles
router.get("/all", getAllProfiles);

//PUT /api/profile Create/Update Profile in MongoDB
router.put("/", upsertProfile);

export default router;