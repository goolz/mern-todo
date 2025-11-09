import express from 'express';
import jwt from 'jsonwebtoken';

import Todo from '../models/Todo.js';
import User from '../models/User.js';

const router = express.Router();

// Middleware to check token
const auth = (req, res, next) => {
  // Accept header in either lowercase or uppercase (some clients vary)
  const authHeader = req.headers['authorization'] || req.headers['Authorization'];
  if (!authHeader) {
    return res.status(401).json({ error: 'Authorization header missing' });
  }

  // Support both 'Bearer <token>' and raw token formats
  const parts = authHeader.split(' ').filter(Boolean);
  let token;
  if (parts.length === 2 && /^Bearer$/i.test(parts[0])) {
    token = parts[1];
  } else {
    // Fallback: assume whole header is the token
    token = authHeader.trim();
  }

  if (!token) {
    return res.status(401).json({ error: 'Token not provided' });
  }

  try {
    // jwt.verify will throw on invalid/expired token when used synchronously
    const user = jwt.verify(token, process.env.JWT_SECRET);
    req.user = user;
    next();
  } catch (err) {
    console.error('Token verification failed:', err?.message ?? err);
    return res.status(403).json({ error: 'Invalid or expired token' });
  }
};

router.get("/", auth, async (req, res) => {
  const todos = await Todo.find({ user: req.user.id });
  res.json(todos);
});

router.post("/", auth, async (req, res) => {
  const todo = new Todo({ text: req.body.text, user: req.user.id });
  await todo.save();
  res.json(todo);
});

router.delete("/:id", auth, async (req, res) => {
  await Todo.findByIdAndDelete(req.params.id);
  res.json({ message: "Deleted" });
});

export default router;
