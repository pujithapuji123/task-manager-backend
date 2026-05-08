const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('./User');
const Task = require('./Task');

const app = express();
app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGO_URI).then(() => console.log("✅ DB Connected"));

// --- STRICT REGEX ---
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const passwordRegex = /^(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

// --- ROUTES ---
app.post('/register', async (req, res) => {
  const { name, email, password, role } = req.body;
  if (!emailRegex.test(email) || !passwordRegex.test(password)) {
    return res.status(400).json({ message: "Invalid format or weak password." });
  }
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    await new User({ name, email, password: hashedPassword, role }).save();
    res.status(201).json({ message: "User Created" });
  } catch (e) { res.status(400).json({ message: "Registration failed" }); }
});

app.post('/login', async (req, res) => {
  const user = await User.findOne({ email: req.body.email });
  if (user && await bcrypt.compare(req.body.password, user.password)) {
    res.json({ id: user._id, name: user.name, role: user.role });
  } else { res.status(401).json({ message: "Invalid credentials" }); }
});

app.get('/members', async (req, res) => {
  const members = await User.find({ role: 'Member' }, 'name');
  res.json(members);
});

app.post('/tasks', async (req, res) => {
  const task = new Task(req.body);
  await task.save();
  res.status(201).json(task);
});

app.get('/tasks', async (req, res) => {
  const tasks = await Task.find();
  res.json(tasks);
});

app.patch('/tasks/:id', async (req, res) => {
  const task = await Task.findByIdAndUpdate(req.params.id, { status: 'Completed' }, { new: true });
  res.json(task);
});

app.listen(5000, '0.0.0.0', () => console.log("🚀 Dark Mode API on 5000"));