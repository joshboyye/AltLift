import User from "../models/User.js"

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
