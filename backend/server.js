require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const { startCronJobs } = require('./utils/cronScheduler');

const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const documentRoutes = require('./routes/documentRoutes');
const importantDateRoutes = require('./routes/importantDateRoutes');
const healthRoutes = require('./routes/healthRoutes');
const careerRoutes = require('./routes/careerRoutes');
const todoRoutes = require('./routes/todoRoutes');
const calendarRoutes = require('./routes/calendarRoutes');
const upload = require('./middleware/uploadMiddleware');
const { protect } = require('./middleware/authMiddleware');

connectDB();
startCronJobs();

const app = express();

app.use(cors());
app.use(express.json({ limit: '15mb' })); // Supports voice audio notes & payloads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.get('/', (req, res) => {
  res.json({ app: 'PulseAlpha Backend API', status: 'Running' });
});

// Document image upload endpoint
app.post('/api/upload', protect, upload.single('photo'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'No image file received' });
  }
  res.json({ photoUrl: `/uploads/${req.file.filename}` });
});

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/important-dates', importantDateRoutes);
app.use('/api/health', healthRoutes);
app.use('/api/career', careerRoutes);
app.use('/api/todos', todoRoutes);
app.use('/api/calendar', calendarRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`PulseAlpha Server running on http://localhost:${PORT}`);
});
const filesRouter = require('./routes/files');
app.use('/api/files', filesRouter);
const aiHealthRouter = require('./routes/aiHealth');
app.use('/api/ai/health', aiHealthRouter);
const aiAssistantRoutes = require('./routes/aiAssistant');
app.use('/api/ai/assistant', aiAssistantRoutes);