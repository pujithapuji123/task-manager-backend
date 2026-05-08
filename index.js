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

// 1. HEALTH CHECK ROUTE (Prevents Railway 1-minute crash)
app.get('/', (req, res) => {
  res.status(200).send("EduTask Backend is Live! 🚀");
});

// Database Connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("✅ Database Connected Successfully"))
  .catch(err => console.error("❌ MongoDB Connection Error:", err));

// 2. ADMIN SECURITY MIDDLEWARE
const verifyAdmin = async (req, res, next) => {
  const { adminid } = req.headers;
  if (!adminid) return res.status(401).json({ message: "No credentials provided" });
  
  try {
    const user = await User.findById(adminid);
    if (user && user.role === 'Admin') return next();
    res.status(403).json({ message: "Unauthorized: Admin access required" });
  } catch (err) {
    res.status(500).json({ message: "Server error in verification" });
  }
};

// --- AUTH ROUTES ---
app.post('/register', async (req, res) => {
  const { name, email, password, role } = req.body;
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({ name, email, password: hashedPassword, role });
    await newUser.save();
    res.status(201).json({ message: "User registered successfully" });
  } catch (err) {
    res.status(400).json({ message: "User already exists or invalid data" });
  }
});

app.post('/login', async (req, res) => {
  try {
    const user = await User.findOne({ email: req.body.email });
    if (user && await bcrypt.compare(req.body.password, user.password)) {
      res.json({ id: user._id, name: user.name, role: user.role });
    } else {
      res.status(401).json({ message: "Invalid email or password" });
    }
  } catch (err) {
    res.status(500).json({ message: "Server error during login" });
  }
});

// --- USER MANAGEMENT ---
app.get('/members', async (req, res) => {
  try {
    const members = await User.find({ role: 'Member' }, 'name');
    res.json(members);
  } catch (err) {
    res.status(500).json({ message: "Error fetching members" });
  }
});

// --- TASK ROUTES ---
app.post('/tasks', verifyAdmin, async (req, res) => {
  try {
    const task = new Task(req.body);
    await task.save();
    res.status(201).json(task);
  } catch (err) {
    res.status(400).json({ message: "Error creating task" });
  }
});

app.get('/tasks', async (req, res) => {
  try {
    const tasks = await Task.find();
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: "Error fetching tasks" });
  }
});

app.patch('/tasks/:id', async (req, res) => {
  try {
    const task = await Task.findByIdAndUpdate(
      req.params.id, 
      { status: 'Completed' }, 
      { new: true }
    );
    res.json(task);
  } catch (err) {
    res.status(500).json({ message: "Error updating task" });
  }
});

// 3. CLOUD-READY PORT CONFIGURATION
const PORT = process.env.PORT || 5000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Server is running on port ${PORT}`);
});