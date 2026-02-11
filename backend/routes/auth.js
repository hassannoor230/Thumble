const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const memoryStore = require('../utils/memoryStore');

// Flag to check if using memory storage
let useMemoryStore = false;

// Check MongoDB status
router.use((req, res, next) => {
  const mongoose = require('mongoose');
  useMemoryStore = mongoose.connection.readyState !== 1;
  console.log('📊 DB Check: MongoDB ready =', mongoose.connection.readyState === 1, 'Using MemoryStore =', useMemoryStore);
  next();
});

// Generate JWT Token
const generateToken = (userId, email) => {
  console.log('🔑 Generating token: userId =', userId, 'email =', email);
  return jwt.sign({ userId, email }, process.env.JWT_SECRET || 'your-secret-key-change-in-production', {
    expiresIn: '30d'
  });
};

// @route   POST /api/auth/register
// @desc    Register a new user
// @access  Public
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Validate input
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, email, and password'
      });
    }

    if (useMemoryStore) {
      // Use memory storage
      try {
        const user = await memoryStore.registerUser(name, email, password);
        const token = generateToken(email, email);

        res.status(201).json({
          success: true,
          message: 'User registered successfully',
          token,
          user: {
            id: email,
            name: user.name,
            email: user.email,
            plan: user.plan,
            thumbnailsGenerated: user.thumbnailsGenerated
          }
        });
      } catch (error) {
        return res.status(400).json({
          success: false,
          message: error.message
        });
      }
    } else {
      // Use MongoDB
      // Check if user already exists
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: 'User already exists with this email'
        });
      }

      // Create new user
      const user = await User.create({
        name,
        email,
        password,
        // Give unlimited access to this email
        isUnlimited: email === 'hassannoor2309@gmail.com',
        plan: email === 'hassannoor2309@gmail.com' ? 'enterprise' : 'free'
      });

      // Generate token
      const token = generateToken(user._id, user.email);

      res.status(201).json({
        success: true,
        message: 'User registered successfully',
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          plan: user.plan,
          isUnlimited: user.isUnlimited,
          thumbnailsGenerated: user.thumbnailsGenerated
        }
      });
    }
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Error registering user',
      error: error.message
    });
  }
});

// @route   POST /api/auth/login
// @desc    Login user
// @access  Public
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password'
      });
    }

    if (useMemoryStore) {
      // Use memory storage
      try {
        const user = await memoryStore.loginUser(email, password);
        const token = generateToken(email, email);

        res.json({
          success: true,
          message: 'Login successful',
          token,
          user: {
            id: email,
            name: user.name,
            email: user.email,
            plan: user.plan,
            thumbnailsGenerated: user.thumbnailsGenerated
          }
        });
      } catch (error) {
        return res.status(401).json({
          success: false,
          message: error.message
        });
      }
    } else {
      // Use MongoDB
      // Find user and include password field
      const user = await User.findOne({ email }).select('+password');
      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'Invalid email or password'
        });
      }

      // Check password
      const isPasswordValid = await user.comparePassword(password);
      if (!isPasswordValid) {
        return res.status(401).json({
          success: false,
          message: 'Invalid email or password'
        });
      }

      // Generate token
      const token = generateToken(user._id, user.email);

      res.json({
        success: true,
        message: 'Login successful',
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          plan: user.plan,
          isUnlimited: user.isUnlimited,
          thumbnailsGenerated: user.thumbnailsGenerated
        }
      });
    }
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Error logging in',
      error: error.message
    });
  }
});

// @route   GET /api/auth/me
// @desc    Get current user
// @access  Private
router.get('/me', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'No token provided'
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key-change-in-production');
    
    if (useMemoryStore) {
      const user = memoryStore.getUserByEmail(decoded.email);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      res.json({
        success: true,
        user: {
          id: decoded.email,
          name: user.name,
          email: user.email,
          plan: user.plan,
          thumbnailsGenerated: user.thumbnailsGenerated
        }
      });
    } else {
      const user = await User.findById(decoded.userId);

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      res.json({
        success: true,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          plan: user.plan,
          thumbnailsGenerated: user.thumbnailsGenerated
        }
      });
    }
  } catch (error) {
    console.error('Auth verification error:', error);
    res.status(401).json({
      success: false,
      message: 'Invalid or expired token'
    });
  }
});

module.exports = router;
