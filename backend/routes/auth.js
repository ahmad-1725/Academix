const express = require('express');
const router = express.Router();
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const { fetchUser } = require('../middleware/fetchUser');

// Ensure JWT_SECRET exists
const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
  console.error("ERROR: JWT_SECRET is not defined in .env");
  process.exit(1);
}
console.log("AUTH ROUTE FILE LOADED");


const validateLogin = [
  body('email', 'Invalid email').isEmail(),
  body('password', 'Password must be at least 5 characters').isLength({ min: 5 })
];

const validateRegister = [
  body('name').trim().isLength({ min: 2 }),
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 5 }),
  body('role')
    .trim()
    .notEmpty()
    .isIn(['admin', 'teacher', 'student']),
  body('rollNo').optional().trim()
];

router.post('/register', validateRegister, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      error: errors.array()[0].msg,
    });
  }

  const { rollNo, name, email, password, role } = req.body;

  try {
    // check existing user
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        error: "User already exists",
      });
    }

    // student rule
    if (role === "student" && !rollNo) {
      return res.status(400).json({
        success: false,
        error: "Roll No is required for students",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      rollNo: role === "student" ? rollNo : undefined,
      name,
      email,
      password: hashedPassword,
      role,
    });

    const authToken = jwt.sign(
      { user: { id: user._id, role: user.role } },
      JWT_SECRET,
      { expiresIn: "2h" }
    );

    return res.json({ success: true, authToken });
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      success: false,
      error: "Server error",
    });
  }
});

// ===== LOGIN ROUTE =====
router.post('/login', validateLogin, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  const { email, password } = req.body;

  try {
    // Ensure DB is connected
    if (require('mongoose').connection.readyState !== 1) {
      return res.status(500).json({ success: false, error: "Database not connected" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ success: false, error: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ success: false, error: "Invalid credentials" });
    }

    const payload = { user: { id: user._id, role: user.role } };
    const authToken = jwt.sign(payload, JWT_SECRET, { expiresIn: '2h' });

    res.json({ success: true, authToken });

  } catch (err) {
    console.error("LOGIN ERROR:", err.message);
    res.status(500).json({ success: false, error: "Internal Server Error" });
  }
});

// ===== GET PROFILE =====
router.post('/profile', fetchUser, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) {
      return res.status(404).json({ success: false, error: "User not found" });
    }
    res.json({ success: true, user });
  } catch (err) {
    console.error("PROFILE ERROR:", err.message);
    res.status(500).json({ success: false, error: "Internal Server Error" });
  }
});

module.exports = router;
