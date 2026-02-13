const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const axios = require('axios');

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

// Models
const User = require('./models/User');
const Subject = require('./models/Subject');

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err));

// Middleware: Auth
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.sendStatus(401);
  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

// --- AUTH ROUTES ---
app.post('/api/auth/register', async (req, res) => {
  try {
    const hashedPassword = await bcrypt.hash(req.body.password, 10);
    const user = new User({ ...req.body, password: hashedPassword });
    await user.save();
    res.status(201).json({ message: 'User created' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  const user = await User.findOne({ email: req.body.email });
  if (!user || !await bcrypt.compare(req.body.password, user.password)) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);
  res.json({ token, user: { id: user._id, name: user.name } });
});

// --- SUBJECT ROUTES ---
app.get('/api/subjects', authenticateToken, async (req, res) => {
  const subjects = await Subject.find({ userId: req.user.id });
  res.json(subjects);
});

app.post('/api/subjects', authenticateToken, async (req, res) => {
  const subject = new Subject({ ...req.body, userId: req.user.id });
  await subject.save();
  res.status(201).json(subject);
});

// --- AI SCHEDULING ROUTE ---
app.get('/api/schedule/generate', authenticateToken, async (req, res) => {
  try {
    const subjects = await Subject.find({ userId: req.user.id });
    const user = await User.findById(req.user.id);

    // Call Python AI Service
    const aiResponse = await axios.post(`${process.env.AI_SERVICE_URL}/generate-schedule`, {
      subjects,
      available_hours: user.preferences.dailyStudyHours
    });

    res.json(aiResponse.data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'AI Service failure' });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
