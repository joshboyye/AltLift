import WorkoutRoutine from "../models/WorkoutRoutine.js"

// Get all saved workouts of the authenticated user
export const getWorkouts = async (req, res) => {
    try {
        const workouts = await WorkoutRoutine.find({
            user: req.user._id
        }).populate("exercises.exercise")

        res.status(200).json(workouts)
    
    } catch (error) {
        res.status(500).json({
            message: "Failed to retrieve workouts",
            error: error.message
        })
    }
}

// Create a new workout for the authenticated user
export const createWorkout = async (req,res) => {
    try {
        const { routineName, exercises } = req.body

        const workout = await WorkoutRoutine.create({
            routineName,
            exercises,
            user: req.user._id
        })

        res.status(201).json({
            message: "Workout saved successfully",
            workout
        })

    } catch (error) {
        res.status(400).json({
            message: "Failed to save workout",
            error: error.message
        })
    }
}

// Update existing workout from authenticated user
export const updateWorkout = async (req, res) => {
    try {
        const { routineName, exercises } = req.body

        const workout = await WorkoutRoutine.findByIdAndUpdate(
            {
                _id: req.params.id,
                user: req.user._id
            },
            {
                $set: {
                    routineName,
                    exercises
                }
            },
            {
                returnDocument: "after",
                runValidators: true
            }
        )

        if (!workout) {
            return res.status(404).json({
                message: "Workout not found"
            })
        }

        res.status(200).json({
            message: "Workout updated successfully",
            workout
        })

    } catch (error) {
        res.status(400).json({
            message: "Failed to update workout",
            error: error.message
        })
    }
}

// Delete existing workout for authenticated user
export const deleteWorkout = async (req, res) => {
    try {
        const workout = await WorkoutRoutine.findOneAndDelete({
            _id: req.params.id,
            user: req.user._id
        })

        if (!workout) {
            return res.status(404).json({
                message: "Workout not found"
            })
        }

        res.status(200).json({
            message: "Workout deleted successfully"
        })

    } catch (error) {
        res.status(500).json({
            message: "Failed to delete workout",
            error: error.message
        })
    }
}