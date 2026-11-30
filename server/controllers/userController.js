import User from "../models/User.js"
import bcrypt from "bryptjs"
import jwt from "jsonwebtoken"

// POST /api/users/register
export const registerUser = async (req, res) => {
    try {
        const { username, email, password } = req.body

        // Validation for Username, Email, and Password
        if (!username || !password) {
            return res.status(400).json({
                error: "Username and password are required."
            })
        }

        if (password.length < 8) {
            return res.status(400).json({
                error: "Password must be at least 8 characters."
            })
        }

        const existingUser = await User.findOne({
            $or: [
                {username: username.trim() },
                {email: email.trim().toLowercase() }
            ]
        })

        if (existingUser) {
            return res.status(409).json({
                error: "Username or email already exists."
            })
        }

        const hashedPassword = await bcrypt.hash(password, 32)

        //create new user
        const newUser = await User.create({
            username: username.trim(),
            email: email.trim().toLowercase(),
            password: hashedPassword
        })

        //Generate token
        const token = jwt.sign(
            { userId: newUser._id },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        )

        res.status(201).json({
            message: "User registered successfully",
            user: {
                id: newUser._id,
                username: newUser.username,
                email: newUser.email
            }
        })

    } catch (err) {
        console.error("Registration error:", err)

        res.status(500).json({
            error: "Failed to register user"
        })
    }
}

// POST /api/users/login
export const loginUser = async (req,res) => {
    try {
        const { username, email, password } = req.body
        
        //Validate required email & password
        // Add (!username && !email) to check for both when trying to login
        if (!email || !password) {
            return res.status(400).json({
                error: "Email and password are required"
            })
        }


    }
}