import Users from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

// POST /api/users/register
export const registerUser = async (req, res) => {
  try {
    const { username, email, password } = req.body;

    // Validation for Username, Email, and Password
    if (!username || !email || !password) {
      return res.status(400).json({
        error: "Username, email, and password are required.",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        error: "Password must be at least 8 characters.",
      });
    }

    const normalizedUsername = username.trim();
    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await Users.findOne({
      $or: [{ username: normalizedUsername }, { email: normalizedEmail }],
    });

    if (existingUser) {
      return res.status(409).json({
        error: "Username or email already exists.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    //create new user
    const newUser = await Users.create({
      username: normalizedUsername,
      email: normalizedEmail,
      password: hashedPassword,
    });

    //Generate token
    const token = jwt.sign({ userId: newUser._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    res.status(201).json({
      message: "User registered successfully",
      token,
      user: {
        id: newUser._id,
        username: newUser.username,
        email: newUser.email,
      },
    });
  } catch (err) {
    console.error("Registration error:", err);

    res.status(500).json({
      error: "Failed to register user",
    });
  }
};

// POST /api/users/login
export const loginUser = async (req, res) => {
  try {
    const { login, password } = req.body;

    //Validate required email & password
    // Add (!username && !email) to check for both when trying to login
    if (!login || !password) {
      return res.status(400).json({
        error: "Username/email and password are required",
      });
    }

    // Find user by username or email
    const user = await Users.findOne({
      $or: [{ username: login.trim() }, { email: login.trim().toLowerCase() }],
    });

    if (!user) {
      return res.status(401).json({
        error: "Invalid username/email or password.",
      });
    }

    // Compare submitted password with stored hash
    const passwordMatch = await bcrypt.compare(password, user.password);

    if (!passwordMatch) {
      return res.status(401).json({
        error: "Invalid username/email or password.",
      });
    }

    // Generate JWT
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    // Successful login
    res.status(200).json({
      message: "Login successful.",
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
      },
    });
  } catch (err) {
    console.error("Login error:", err);

    res.status(500).json({
      error: "Failed to log in.",
    });
  }
};

export const getUsers = async (req, res) => {
  try {
    const users = await Users.find().select("-password").lean();

    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ message: "Failed to retrieve users" });
  }
};
