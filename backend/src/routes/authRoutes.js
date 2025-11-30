const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const router = express.Router();

const generateToken = (id) => {
  const payload = { id };
  const secret = process.env.JWT_SECRET || 'devsecret';
  const options = { expiresIn: '7d' };
  return jwt.sign(payload, secret, options);
};

// Seed an initial admin if none exists (for demo purposes)
router.post('/seed-admin', async (req, res) => {
  try {
    const existing = await User.findOne({ email: 'admin@iskillspot.com' });
    if (existing) {
      return res.json({ message: 'Admin already exists' });
    }
    const admin = await User.create({
      name: 'iSkillspot Admin',
      email: 'admin@iskillspot.com',
      password: 'password123',
      role: 'admin',
    });
    res.status(201).json({
      message: 'Admin user created',
      email: admin.email,
      password: 'password123',
    });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to seed admin' });
  }
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Please provide email and password' });
  }

  try {
    const user = await User.findOne({ email });
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    res.json({
      token: generateToken(user._id),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Login failed' });
  }
});

module.exports = router;