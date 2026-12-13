import WorkoutRoutine from "../models/WorkoutRoutine.js";

// Get all saved workouts of the authenticated user
export const getWorkouts = async (req, res) => {
  try {
    const workouts = await WorkoutRoutine.find({
      user: req.user._id,
    }).populate("exercises.exercise");

    res.status(200).json(workouts);
  } catch (error) {
    res.status(500).json({
      message: "Failed to retrieve workouts",
      error: error.message,
    });
  }
};

// Create a new workout for the authenticated user or save existing
export const saveWorkout = async (req, res) => {
  console.log("saveWorkout running", req.body.routineName);
  try {
    const { routineName, exercises } = req.body;

    const workout = await WorkoutRoutine.findOneAndUpdate(
      { user: req.user._id, routineName },
      { $set: { exercises } },
      {
        upsert: true,
        new: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      },
    );

    res.status(200).json({
      message: "Workout saved successfully",
      workout,
    });
  } catch (error) {
    res.status(400).json({
      message: "Failed to save workout",
      error: error.message,
    });
  }
};

//Rename workout
export const renameWorkout = async (req, res) => {
  try {
    const newName = req.body.newName?.trim();
    if (!newName) {
      res.status(400).json({
        message: "New name required!",
      });
    }

    //Check for duplicate naming
    const existing = await WorkoutRoutine.findOneAndDelete({
      user: req.user._id,
      routineName: req.params.routineName,
    });

    if (existing && existing.routineName !== req.params.routineName) {
      return res.status(409).json({ message: "Title already used" });
    }

    await WorkoutRoutine.findOneAndUpdate(
      { user: req.user._id, routineName: req.params.routineName },
      { $set: { routineName: newName } },
      { runValidators: true },
    );

    //No matches, allow for renaming
    res.status(200).json({
      message: "Workout renamed successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to rename workout",
      error: error.message,
    });
  }
};

// Delete existing workout for authenticated user
export const deleteWorkout = async (req, res) => {
  try {
    await WorkoutRoutine.findOneAndDelete({
      user: req.user._id,
      routineName: req.params.routineName,
    });

    res.status(200).json({
      message: "Workout deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete workout",
      error: error.message,
    });
  }
};
