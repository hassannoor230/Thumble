const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');


dotenv.config();

const app = express();

app.use(cors({
  origin: [process.env.FRONTEND_URL || 'http://localhost:5173', 'http://127.0.0.1:5173'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));


const authRoutes = require('./routes/auth');
const thumbnailRoutes = require('./routes/thumbnails');
const userRoutes = require('./routes/users');
const paymentRoutes = require('./routes/payment');


let dbConnected = false;

const connectDB = async () => {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error('MONGODB_URI is not defined in .env file');
    }

    await mongoose.connect(process.env.MONGODB_URI, {
      connectTimeoutMS: 5000,
      serverSelectionTimeoutMS: 5000,
    });

    console.log('✅ MongoDB Connected Successfully');
    console.log(`📊 Database Name: ${mongoose.connection.name}`);
    dbConnected = true;
  } catch (error) {
    console.error('⚠️  MongoDB Connection Warning:', error.message);
    console.log('💾 Running in offline mode - using in-memory storage');
    dbConnected = false;
  }
};


connectDB();


app.use('/api/auth', authRoutes);
app.use('/api/thumbnails', thumbnailRoutes);
app.use('/api/users', userRoutes);
app.use('/api/payment', paymentRoutes);


app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    message: 'Thumbnail Generator API is running',
    time: new Date().toISOString()
  });
});


app.use((err, req, res, next) => {
  console.error('🔥 Error:', err.stack);
  res.status(500).json({
    success: false,
    message: 'Internal Server Error',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});


const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(` Server running on port ${PORT}`);
  console.log(`API URL: http://localhost:${PORT}`);
});

module.exports = app;
