import mongoose from "mongoose"
import dotenv from "dotenv"
import User from "../models/User.js"
import Preference from "../models/Preference.js"

dotenv.config()

const preferenceData = [
    {
        email: "testuser1@example.com",
        preferences: {
            equipment: [ "dumbbells", "barbell", "bench", "ez bar" ],
            avoidPatterns: [ "Hinge", "Lunge" ]
        }
    },
    {
        email: "testuser2@example.com",
        preferences: {
            equipment: [ "bodyweight", "resistance band", "pull up bar" ],
            avoidPatterns: [ "Squat", "Carry" ]
        }
    }
]

const seedPreferences = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI)

        console.log("Connected to MongoDB")

        for (const item of preferenceData) {
            const user = await User.findOne({
                email: item.email.toLowerCase()
            })

            if(!user) {
                console.log(`User not found: ${item.email}`)
                continue
            }

            await Preference.findOneAndUpdate(
                { user: user._id },
                {
                    $set: {
                        ...item.preferences,
                        user: user._id
                    }
                },
                {
                    upsert: true,
                    returnDocument: "after",
                    runValidators: true
                }
            )

            console.log(`Preferences seeded for ${item.email}`)
        }

        console.log("Preference seeding completed")

    } catch (error) {
        console.error("Preference seeding failed:", error)

    } finally {
        await mongoose.disconnect()
    }
}

seedPreferences()