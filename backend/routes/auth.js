import bcrypt from 'bcryptjs';
import express from 'express';
import jwt from 'jsonwebtoken';

import User from '../models/User.js';

const router = express.Router();

router.post("/register", async (req, res) => {
  const { email, password } = req.body;
  console.log(email, password);
  const hashed = await bcrypt.hash(password, 10);
  const user = new User({ email, password: hashed });
  await user.save()
  .then(() => {
    console.log("User saved");
    res.status(201).json({ message: "User registered" });
  })
  .catch(err => {
    console.error(err);
    res.status(500).json({ error: "Registration failed" , message: err.message});
  });
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user) return res.status(400).json({ error: "Invalid credentials" });

  const match = await bcrypt.compare(password, user.password);
  if (!match) return res.status(400).json({ error: "Invalid credentials" });

  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);
  res.json({ token });
});

export default router;
