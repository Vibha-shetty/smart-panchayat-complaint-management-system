const express = require("express");
const router = express.Router();
const User = require("../models/User");

/* ================= REGISTER ================= */
router.post("/register", async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    const user = new User({
      name,
      email,
      password,
      role: role || "citizen"
    });

    await user.save();

    res.json(user);
  } catch (err) {
    console.log(err.message);
    res.status(500).json({ message: "Error registering user" });
  }
});

/* ================= LOGIN ================= */
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (!user || user.password !== password) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    // ✅ IMPORTANT RESPONSE FORMAT
    res.json({
      message: "Login successful",
      user: {
        _id: user._id,
        role: user.role
      }
    });

  } catch (err) {
    console.log(err.message);
    res.status(500).json({ message: "Error logging in" });
  }
});

module.exports = router;