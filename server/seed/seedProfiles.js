import mongoose from "mongoose"
import dotenv from "dotenv"
import User from "../models/User.js"
import Profile from "../models/Profile.js"

dotenv.config()

const profiles = [
  {
    email: "testuser1@example.com",
    profile: {
      displayName: "Test User 1",
      weightKg: 70,
      heightCm: 175,
      sex: "Male",
      goal: "Build strength",
      experience: "Beginner",
      sessionsPerWeek: "3",
      sessionLength: "15-30 minutes"
    }
  },
  {
    email: "testuser2@example.com",
    profile: {
      displayName: "Test User 2",
      weightKg: 75,
      heightCm: 180,
      sex: "Male",
      goal: "Stay healthy",
      experience: "Intermediate",
      sessionsPerWeek: "4",
      sessionLength: "60+ minutes"
    }
  },
  {
    email: "testuser3@example.com",
    profile: {
      displayName: "Test User 3",
      weightKg: 65,
      heightCm: 165,
      sex: "Female",
      goal: "Lose weight",
      experience: "Advanced",
      sessionsPerWeek: "3",
      sessionLength: "45-60 minutes"
    }
  }
]

async function seedProfiles() {
  try {
    await mongoose.connect(process.env.MONGO_URI)

    for (const item of profiles) {
      const user = await User.findOne({
        email: item.email.toLowerCase()
      })

      if (!user) {
        console.log(`No user found for ${item.email} skipping.`)
        continue
      }

      await Profile.findOneAndUpdate(
        { user: user._id },
        { $set: { ...item.profile, user: user._id } },
        { upsert: true, new: true, runValidators: true }
      )

      console.log(`Seeded profile for ${item.email}`)
    }
  } catch (error) {
    console.error("Profile seeding failed:", error)
  } finally {
    await mongoose.disconnect()
  }
}

seedProfiles()