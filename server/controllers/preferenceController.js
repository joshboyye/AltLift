import Preference from "../models/Preference.js"

// Get authenticated user's preferences
export const getPreferences = async (req, res) => {
    try {
        let preferences = await Preference.findOne({
            user: req.user._id
        })

        // Default preferences if none exist yet
        if (!preferences) {
            preferences = {
                equipment: [],
                avoidPatterns: []
            }
        }

        res.status(200).json(preferences)

    } catch (error) {
        res.status(500).json({
            message: "Failed to retrieve preferences"
        })
    }
}

// Create or update authenticated user's preferences
export const updatePreferences = async (req, res) => {
    try {
        const { equipment, avoidPatterns } = req.body

        const preferences = await Preference.findOneAndUpdate(
            { user: req.user._id },
            {
                $set: {
                    equipment,
                    avoidPatterns,
                    user: req.user_id
                }
            },
            {
                upsert: true,
                returnDocument: "after",
                runValidators: true
            }
        )

        res.status(200).json({
            message: "Preferences saved successfully",
            preferences
        })

    } catch (error) {
        res.status(400).json({
            message: "Failed to save preferences",
            error: error.message 
        })
    }
}