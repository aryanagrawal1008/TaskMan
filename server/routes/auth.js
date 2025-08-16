import { Router } from "express";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const router = Router();

const makeToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });

router.post("/register", async (req, res) => {
  try {
    const { name, username, email, password } = req.body;

    // Validate fields
    if (!name?.trim() || !username?.trim() || !email?.trim() || !password) {
      return res.status(400).json({ error: "All fields required" });
    }

    // Check email and username uniqueness
    const emailExists = await User.findOne({ email });
    if (emailExists) return res.status(409).json({ error: "Email already registered" });

    const usernameExists = await User.findOne({ username });
    if (usernameExists) return res.status(409).json({ error: "Username already taken" });

    // Create user
    const user = await User.create({ name, username, email, password });

    // Generate token
    const token = makeToken(user._id);

    res.status(201).json({
      user: { id: user._id, name: user.name, username: user.username, email: user.email },
      token,
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Registration failed" });
  }
});



router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ error: "Invalid credentials" });
    }
    const token = makeToken(user._id);
    res.json({ user: { id: user._id, name: user.name, email: user.email }, token });
  } catch {
    res.status(500).json({ error: "Login failed" });
  }
});

router.get("/me", async (req, res) => {
  // optional: allow client to refresh profile with token (send token, decode manually on client)
  res.json({ hint: "Use token to access protected routes; /me is optional." });
});

export default router;
