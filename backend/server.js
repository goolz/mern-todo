import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import mongoose from 'mongoose';

import authRoutes from './routes/auth.js';
import todoRoutes from './routes/todos.js';

dotenv.config();
const app = express();
const port = 3001;

app.get("/", (req, res) => {
  console.log("API Health accessed");
  res.send("API is running...");
});
app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/todos", todoRoutes);

mongoose.connect(process.env.MONGO_URI)
.then(() => {
  console.log("MongoDB Connected");
  app.listen(port, () => console.log(`Server running on port ${port}`));
})
.catch(err => console.error(err));