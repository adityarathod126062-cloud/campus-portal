const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ MongoDB Connected!'))
  .catch((err) => console.log('❌ DB Error:', err));

// ==========================================
// 1. DATABASE SCHEMAS
// ==========================================
const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, default: 'student' } // 'student' ya 'admin'
});
const User = mongoose.model('User', userSchema);

const complaintSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  studentName: { type: String, required: true },
  title: { type: String, required: true },
  category: { type: String, required: true },
  status: { type: String, default: 'Pending ⏳' },
  createdAt: { type: Date, default: Date.now }
});
const Complaint = mongoose.model('Complaint', complaintSchema);

// ==========================================
// 2. AUTH ROUTES
// ==========================================
app.post('/api/register', async (req, res) => {
  try {
    const { username, password } = req.body;
    const existingUser = await User.findOne({ username });
    if (existingUser) return res.status(400).json({ message: "Username pehle se hai!" });

    const hashedPassword = await bcrypt.hash(password, 10);
    // Smart Trick: Agar username 'admin' hai, toh usko Admin role do!
    const role = username.toLowerCase() === 'admin' ? 'admin' : 'student';

    const newUser = new User({ username, password: hashedPassword, role });
    await newUser.save();
    res.status(201).json({ message: "Account Created!" });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

app.post('/api/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const user = await User.findOne({ username });
    if (!user) return res.status(400).json({ message: "User nahi mila!" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: "Galat password!" });

    const token = jwt.sign({ id: user._id, username: user.username, role: user.role }, process.env.JWT_SECRET);
    res.json({ token, username: user.username, role: user.role });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// ==========================================
// 3. MIDDLEWARE (Security Check)
// ==========================================
const verifyToken = (req, res, next) => {
  const token = req.headers['authorization'];
  if (!token) return res.status(401).json({ message: "Access Denied!" });

  jwt.verify(token.split(" ")[1], process.env.JWT_SECRET, (err, verifiedUser) => {
    if (err) return res.status(403).json({ message: "Invalid Token" });
    req.user = verifiedUser;
    next();
  });
};

// ==========================================
// 4. SECURE COMPLAINT ROUTES
// ==========================================
app.get('/api/complaints', verifyToken, async (req, res) => {
  try {
    let query = {};
    // Agar student hai, toh sirf uski complaints dikhao. Admin hai toh sabki dikhao.
    if (req.user.role === 'student') {
      query.studentId = req.user.id;
    }
    const complaints = await Complaint.find(query).sort({ createdAt: -1 });
    res.json(complaints);
  } catch (err) {
    res.status(500).json({ message: "Error fetching data" });
  }
});

app.post('/api/complaints', verifyToken, async (req, res) => {
  try {
    const newComplaint = new Complaint({
      studentId: req.user.id,
      studentName: req.user.username,
      title: req.body.title,
      category: req.body.category
    });
    await newComplaint.save();
    res.status(201).json(newComplaint);
  } catch (err) {
    res.status(500).json({ message: "Error saving data" });
  }
});

app.put('/api/complaints/:id', verifyToken, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ message: "Sirf Admin update kar sakta hai!" });
  const updated = await Complaint.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
  res.json(updated);
});

app.delete('/api/complaints/:id', verifyToken, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ message: "Sirf Admin delete kar sakta hai!" });
  await Complaint.findByIdAndDelete(req.params.id);
  res.json({ message: "Deleted" });
});

app.listen(process.env.PORT || 5000, () => console.log('🚀 Secure Campus Backend Running!'));