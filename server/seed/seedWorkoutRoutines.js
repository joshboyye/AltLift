import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "../models/User.js";
import Exercise from "../models/Exercise.js";
import WorkoutRoutine from "../models/WorkoutRoutine.js";

dotenv.config();

const workoutData = [
    {
        email: "testuser1@example.com",
        routineName: "Push Day",
        exercises: [
            {
                name: "Barbell Bench Press",
                sets: 3,
                reps: 10,
                weight: 0
            },
            {
                name: "Incline Dumbbell Press",
                sets: 3,
                reps: 10,
                weight: 0
            },
            {
                name: "Dumbbell Shoulder Press",
                sets: 3,
                reps: 10,
                weight: 0
            },
            {
                name: "Dumbbell Lateral Raise",
                sets: 3,
                reps: 12,
                weight: 0
            },
            {
                name: "Skull Crusher",
                sets: 3,
                reps: 12,
                weight: 0
            }
        ]
    }
];

const seedWorkoutRoutines = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        console.log("Connected to MongoDB");

        for (const item of workoutData) {

            // Find the user
            const user = await User.findOne({
                email: item.email.toLowerCase()
            });

            if (!user) {
                console.log(`User not found: ${item.email}`);
                continue;
            }

            // Find the exercises and retrieve their ObjectIds
            const exercises = [];

            for (const exerciseData of item.exercises) {
                const exercise = await Exercise.findOne({
                    name: exerciseData.name
                });

                if (!exercise) {
                    console.log(`Exercise not found: ${exerciseData.name}`);
                    continue;
                }

                exercises.push({
                    exercise: exercise._id,
                    sets: exerciseData.sets,
                    reps: exerciseData.reps,
                    weight: exerciseData.weight
                });
            }

            // Create or update the workout routine
            await WorkoutRoutine.findOneAndUpdate(
                {
                    user: user._id,
                    routineName: item.routineName
                },
                {
                    $set: {
                        routineName: item.routineName,
                        user: user._id,
                        exercises
                    }
                },
                {
                    upsert: true,
                    returnDocument: "after",
                    runValidators: true
                }
            );

            console.log(`Workout routine seeded for ${item.email}`);
        }

        console.log("Workout routine seeding completed");

    } catch (error) {
        console.error("Workout routine seeding failed:", error);

    } finally {
        await mongoose.disconnect();
    }
};

seedWorkoutRoutines();