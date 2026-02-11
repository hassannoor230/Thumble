const express = require('express');
const router = express.Router();
const Thumbnail = require('../models/Thumbnail');
const User = require('../models/User');
const jwt = require('jsonwebtoken');
const axios = require('axios');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

// Local Thumbnail Generation (100% FREE - SVG Based)

// Middleware to verify JWT token
const authMiddleware = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'No token provided'
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key-change-in-production');
    req.userId = decoded.userId || decoded.id;
    req.userEmail = decoded.email;
    console.log('🔐 Auth: userId =', req.userId, 'email =', req.userEmail);
    next();
  } catch (error) {
    console.error('❌ Auth error:', error.message);
    res.status(401).json({
      success: false,
      message: 'Invalid or expired token'
    });
  }
};

// Check usage limit middleware - DISABLED (all users unlimited)
const checkUsageLimit = async (req, res, next) => {
  try {
    console.log('✅ Usage limit check DISABLED - All users unlimited');
    return next();
  } catch (error) {
    console.error('❌ Unexpected error:', error);
    return next();
  }
};

// Function to generate thumbnail locally using SVG (100% FREE - No API, No extra packages)
const generateThumbnailWithAI = async (title, prompt, style, colorScheme) => {
  try {
    console.log('\n🎨 === GENERATING THUMBNAIL LOCALLY (100% FREE) ===');
    console.log('📝 Title:', title);
    console.log('💰 Cost: 100% FREE - No API, instant generation');

    // Color schemes
    const colorSchemes = {
      'Vibrant': { bg: '#FF6B6B', text: '#FFFFFF', accent: '#FFE66D' },
      'Dark': { bg: '#1A1A2E', text: '#FFFFFF', accent: '#0F3460' },
      'Pastel': { bg: '#FFB6C1', text: '#333333', accent: '#DDA0DD' },
      'Neon': { bg: '#0D0221', text: '#00FF00', accent: '#FF006E' }
    };

    const colors = colorSchemes[colorScheme] || colorSchemes['Vibrant'];

    // Truncate title for display
    const displayTitle = title.substring(0, 40);
    
    // SVG thumbnail
    const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg width="1280" height="720" xmlns="http://www.w3.org/2000/svg">
  <!-- Background -->
  <rect width="1280" height="720" fill="${colors.bg}"/>
  
  <!-- Gradient overlay -->
  <defs>
    <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:${colors.bg};stop-opacity:1" />
      <stop offset="100%" style="stop-color:${colors.accent};stop-opacity:0.3" />
    </linearGradient>
  </defs>
  <rect width="1280" height="720" fill="url(#grad)"/>
  
  <!-- Style elements -->
  ${style === 'Bold & Graphic' ? `
    <circle cx="200" cy="150" r="80" fill="${colors.accent}" opacity="0.6"/>
    <circle cx="1100" cy="600" r="100" fill="${colors.accent}" opacity="0.6"/>
  ` : ''}
  
  ${style === 'Minimal' ? `
    <line x1="0" y1="144" x2="1280" y2="144" stroke="${colors.accent}" stroke-width="4" opacity="0.4"/>
    <line x1="0" y1="288" x2="1280" y2="288" stroke="${colors.accent}" stroke-width="4" opacity="0.4"/>
    <line x1="0" y1="432" x2="1280" y2="432" stroke="${colors.accent}" stroke-width="4" opacity="0.4"/>
    <line x1="0" y1="576" x2="1280" y2="576" stroke="${colors.accent}" stroke-width="4" opacity="0.4"/>
  ` : ''}
  
  ${style === 'Modern' ? `
    <rect x="0" y="0" width="200" height="720" fill="${colors.accent}" opacity="0.5"/>
    <rect x="1080" y="0" width="200" height="720" fill="${colors.accent}" opacity="0.5"/>
  ` : ''}
  
  <!-- Main title -->
  <text x="640" y="320" font-size="72" font-weight="bold" text-anchor="middle" 
        fill="${colors.text}" font-family="Arial" 
        filter="drop-shadow(2px 2px 4px rgba(0,0,0,0.5))">
    ${displayTitle}
  </text>
  
  <!-- Subtitle -->
  ${prompt && prompt.length > 0 ? `
  <text x="640" y="420" font-size="32" font-weight="bold" text-anchor="middle" 
        fill="${colors.accent}" font-family="Arial">
    ${prompt.substring(0, 50)}
  </text>
  ` : ''}
  
  <!-- Border -->
  <rect x="0" y="0" width="1280" height="720" fill="none" 
        stroke="${colors.accent}" stroke-width="8" opacity="0.7"/>
</svg>`;

    // Convert SVG to data URL
    const base64SVG = Buffer.from(svg).toString('base64');
    const imageUrl = `data:image/svg+xml;base64,${base64SVG}`;
    
    console.log('✅ Thumbnail generated instantly');
    console.log('🎉 === THUMBNAIL GENERATED SUCCESSFULLY ===\n');
    return imageUrl;
  } catch (error) {
    console.error('\n❌ === THUMBNAIL GENERATION FAILED ===');
    console.error('Error:', error.message);
    console.error('================================\n');
    throw error;
  }
};

// @route   POST /api/thumbnails/generate
// @desc    Generate a new thumbnail using AI
// @access  Private
router.post('/generate', authMiddleware, checkUsageLimit, async (req, res) => {
  try {
    const { title, userPrompt, aspectRatio, style, colorScheme } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Title is required'
      });
    }

    console.log('🎨 Generating thumbnail for:', req.userEmail);
    
    // Generate image locally (100% FREE, instant)
    const imageUrl = await generateThumbnailWithAI(title, userPrompt || '', style || 'Bold & Graphic', colorScheme || 'Vibrant');

    // Check if using MongoDB or memory storage
    const mongoose = require('mongoose');
    const isUsingMongoDB = mongoose.connection.readyState === 1;

    if (isUsingMongoDB) {
      // Create thumbnail in MongoDB
      // If req.userId is an email (from old token), find the user to get correct ObjectId
      let userId = req.userId;
      if (!userId.match(/^[0-9a-fA-F]{24}$/)) {
        // Not a valid ObjectId, try to find by email
        const user = await User.findOne({ email: req.userEmail });
        if (!user) {
          return res.status(404).json({
            success: false,
            message: 'User not found. Please log in again.'
          });
        }
        userId = user._id.toString(); // Convert ObjectId to string
      }

      const thumbnail = await Thumbnail.create({
        user: userId,
        title: title.trim(),
        userPrompt: userPrompt || '',
        aspectRatio: aspectRatio || '16:9',
        style: style || 'Bold & Graphic',
        colorScheme: colorScheme || 'Vibrant',
        imageUrl
      });

      // Update user's thumbnail count
      const updatedUser = await User.findByIdAndUpdate(userId, {
        $inc: { thumbnailsGenerated: 1 }
      }, { new: true });

      res.status(201).json({
        success: true,
        message: 'Thumbnail generated successfully',
        thumbnail: {
          _id: thumbnail._id,
          title: thumbnail.title,
          userPrompt: thumbnail.userPrompt,
          aspectRatio: thumbnail.aspectRatio,
          style: thumbnail.style,
          colorScheme: thumbnail.colorScheme,
          imageUrl: thumbnail.imageUrl,
          createdAt: thumbnail.createdAt
        },
        usageInfo: {
          generated: updatedUser.thumbnailsGenerated,
          limit: null
        }
      });
    } else {
      // Use in-memory storage
      const memoryStore = require('../utils/memoryStore');
      const user = memoryStore.getUserByEmail(req.userEmail);

      const thumbnail = memoryStore.saveThumbnail(req.userEmail, {
        title: title.trim(),
        userPrompt: userPrompt || '',
        aspectRatio: aspectRatio || '16:9',
        style: style || 'Bold & Graphic',
        colorScheme: colorScheme || 'Vibrant',
        imageUrl
      });

      // Update user count
      user.thumbnailsGenerated = (user.thumbnailsGenerated || 0) + 1;
      user.monthlyGeneratedCount = (user.monthlyGeneratedCount || 0) + 1;

      console.log('✅ Thumbnail saved to memory:', thumbnail.id);

      res.status(201).json({
        success: true,
        message: 'Thumbnail generated successfully',
        thumbnail: {
          _id: thumbnail.id,
          title: thumbnail.title,
          userPrompt: thumbnail.userPrompt,
          aspectRatio: thumbnail.aspectRatio,
          style: thumbnail.style,
          colorScheme: thumbnail.colorScheme,
          imageUrl: thumbnail.imageUrl,
          createdAt: thumbnail.createdAt
        },
        usageInfo: {
          generated: user.thumbnailsGenerated,
          limit: null
        }
      });
    }
  } catch (error) {
    console.error('❌ THUMBNAIL GENERATION ERROR:', error);
    console.error('Error Details:', {
      name: error.name,
      message: error.message,
      code: error.code,
      status: error.status
    });
    
    let errorMessage = 'Error generating thumbnail';
    let statusCode = 500;

    // Handle specific error types
    if (error.message.includes('timed out')) {
      errorMessage = 'OpenAI API request timed out. Please try again.';
    } else if (error.message.includes('API key')) {
      errorMessage = 'OpenAI API key issue. Please contact support.';
      statusCode = 401;
    } else if (error.message.includes('rate limit')) {
      errorMessage = 'Too many requests. Please wait a moment and try again.';
      statusCode = 429;
    } else if (error.message.includes('Invalid')) {
      errorMessage = 'Invalid request to OpenAI. Please check your input.';
      statusCode = 400;
    } else {
      errorMessage = error.message || 'Failed to generate thumbnail with AI';
    }

    res.status(statusCode).json({
      success: false,
      message: errorMessage,
      error: error.message,
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// @route   GET /api/thumbnails
// @desc    Get all thumbnails for logged-in user
// @access  Private
router.get('/', authMiddleware, async (req, res) => {
  try {
    const mongoose = require('mongoose');
    const isUsingMongoDB = mongoose.connection.readyState === 1;

    console.log('🔍 Fetching thumbnails for user:', req.userId);
    console.log('📡 MongoDB connection status:', isUsingMongoDB ? 'Connected' : 'Disconnected');

    if (isUsingMongoDB) {
      const thumbnails = await Thumbnail.find({ user: req.userId })
        .sort({ createdAt: -1 })
        .lean();

      console.log('✅ Thumbnails fetched from MongoDB:', thumbnails.length);

      res.json({
        success: true,
        count: thumbnails.length,
        thumbnails
      });
    } else {
      // Use in-memory storage
      const memoryStore = require('../utils/memoryStore');
      const thumbnails = memoryStore.getUserThumbnails(req.userEmail);

      console.log('✅ Thumbnails fetched from memory store:', thumbnails.length);

      res.json({
        success: true,
        count: thumbnails.length,
        thumbnails: thumbnails.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      });
    }
  } catch (error) {
    console.error('❌ Fetch thumbnails error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching thumbnails',
      error: error.message
    });
  }
});

// @route   GET /api/thumbnails/:id
// @desc    Get single thumbnail by ID
// @access  Private
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const thumbnail = await Thumbnail.findOne({
      _id: req.params.id,
      user: req.userId
    });

    if (!thumbnail) {
      return res.status(404).json({
        success: false,
        message: 'Thumbnail not found'
      });
    }

    res.json({
      success: true,
      thumbnail
    });
  } catch (error) {
    console.error('❌ Fetch thumbnail error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching thumbnail',
      error: error.message
    });
  }
});

// @route   DELETE /api/thumbnails/:id
// @desc    Delete thumbnail
// @access  Private
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const mongoose = require('mongoose');
    const isUsingMongoDB = mongoose.connection.readyState === 1;

    if (isUsingMongoDB) {
      const thumbnail = await Thumbnail.findOne({
        _id: req.params.id,
        user: req.userId
      });

      if (!thumbnail) {
        return res.status(404).json({
          success: false,
          message: 'Thumbnail not found'
        });
      }

      // Delete image file if it's stored locally
      if (thumbnail.imageUrl.startsWith('/uploads/')) {
        const filepath = path.join(__dirname, '..', thumbnail.imageUrl);
        if (fs.existsSync(filepath)) {
          fs.unlinkSync(filepath);
        }
      }

      await Thumbnail.deleteOne({ _id: req.params.id });

      console.log('✅ Thumbnail deleted:', req.params.id);

      res.json({
        success: true,
        message: 'Thumbnail deleted successfully'
      });
    } else {
      // Use in-memory storage
      const memoryStore = require('../utils/memoryStore');
      const deleted = memoryStore.deleteThumbnail(req.userEmail, req.params.id);

      if (!deleted) {
        return res.status(404).json({
          success: false,
          message: 'Thumbnail not found'
        });
      }

      console.log('✅ Thumbnail deleted from memory:', req.params.id);

      res.json({
        success: true,
        message: 'Thumbnail deleted successfully'
      });
    }
  } catch (error) {
    console.error('❌ Delete thumbnail error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting thumbnail',
      error: error.message
    });
  }
});

module.exports = router;
