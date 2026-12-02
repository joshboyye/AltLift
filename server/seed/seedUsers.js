import mongoose from "mongoose"
import dotenv from "dotenv"
import bcrypt from "bcryptjs"
import Users from "../models/Users.js"

dotenv.config()

const sampleUsers = [
    {
        username: "testuser1",
        email: "testuser1@example.com",
        password: "TestPassword123!"
    },
    {
        username: "testuser2",
        email: "testuser2@example.com",
        password: "TestPassword234!"
    },
    {
        username: "testuser3",
        email: "testuser3@example.com",
        password: "TestPassword345!"
    }
]

const seedUsers = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI)
        console.log("Connected to MongoDB")

        for (const sampleUser of sampleUsers) {
            const existingUser = await Users.findOne({
                email: sampleUser.email
            })

            if (existingUser) {
                console.log(
                    `User ${sampleUser.username} already exists. Skipping.`
                )
                continue
            }

            const hashedPassword = await bcrypt.hash(
                sampleUser.password,
                12
            )

            await Users.create({
                username: sampleUser.username,
                email: sampleUser.email,
                password: hashedPassword
            })

            console.log(`Created user: ${sampleUser.username}`)
        }

        console.log("User seeding complete.")

    } catch (err) {
        console.error("Error seeding users:", err)
    } finally {
        await mongoose.disconnect()
        console.log("Disconnected from MongoDB.")
    }
}

seedUsers()