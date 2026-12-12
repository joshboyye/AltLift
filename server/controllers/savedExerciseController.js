import mongoose from "mongoose"
import User from "../models/User.js"
import Exercise from "../models/Exercise.js"

// GET /api/saved-exercises - the logged-in user's saved exercises
export const getSavedExercises = async (req, res) => {
    try {
        const user = await User.findById(req.user._id)
            .populate("savedExercises")
            .lean()

        res.status(200).json({
            data: (user?.savedExercises || []).filter(Boolean)
        })
    } catch (error) {
        res.status(500).json({
            message: "Failed to load saved exercises"
        })
    }
}

// POST /api/saved-exercises/:exerciseId - save an exercise
export const saveExercise = async (req, res) => {
    try {
        const { exerciseId } = req.params

        if (!mongoose.isValidObjectId(exerciseId)) {
            return res.status(400).json({ message: "Invalid exercise id" })
        }

        const exercise = await Exercise.exists({ _id: exerciseId })
        if (!exercise) {
            return res.status(404).json({ message: "Exercise not found" })
        }

        // $addToSet so saving twice doesn't add a duplicate
        const user = await User.findByIdAndUpdate(
            req.user._id,
            { $addToSet: { savedExercises: exerciseId } },
            { returnDocument: "after" }
        ).lean()

        res.status(200).json({
            message: "Exercise saved",
            savedExercises: user.savedExercises
        })
    } catch (error) {
        res.status(500).json({
            message: "Failed to save exercise"
        })
    }
}

// DELETE /api/saved-exercises/:exerciseId - unsave an exercise
export const removeSavedExercise = async (req, res) => {
    try {
        const { exerciseId } = req.params

        if (!mongoose.isValidObjectId(exerciseId)) {
            return res.status(400).json({ message: "Invalid exercise id" })
        }

        const user = await User.findByIdAndUpdate(
            req.user._id,
            { $pull: { savedExercises: exerciseId } },
            { returnDocument: "after" }
        ).lean()

        res.status(200).json({
            message: "Exercise removed from saved",
            savedExercises: user.savedExercises
        })
    } catch (error) {
        res.status(500).json({
            message: "Failed to remove saved exercise"
        })
    }
}
