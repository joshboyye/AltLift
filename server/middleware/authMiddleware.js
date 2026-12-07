import jwt from "jsonwebtoken"
import User from "../models/User.js"

const protect = async (req, res, next) => {
    try {
        // Get token from Authorization header
        const authHeader = req.headers.authorization

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                message: "Not authorized. No token provided."
            })
        }

        // Extract the token
        const token = authHeader.split(" ")[1]

        // Verify the token
        const decoded = jwt.verify(token, process.env.JWT_SECRET)

        // Find the user associated with the token
        const user = await User.findById(decoded.userId).select("-password")

        if(!user) {
            return res.status(401).json({
                message: "User no longer exists."
            })
        }

        // Attach authenticated suer to the request
        req.user = user

        // Continue to the route or controller
        next()
    } catch (error) {
        return res.status(401).json({
            message: "Not authorized. Invalid or expired token."
        })
    }
}

export default protect