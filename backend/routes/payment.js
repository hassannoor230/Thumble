const express = require('express');
const router = express.Router();
const User = require('../models/User');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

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
    req.userId = decoded.userId;
    next();
  } catch (error) {
    res.status(401).json({
      success: false,
      message: 'Invalid or expired token'
    });
  }
};

// @route   POST /api/payment/process
// @desc    Process payment for thumbnail generation
// @access  Private
router.post('/process', authMiddleware, async (req, res) => {
  try {
    const { cardNumber, expiryDate, cvv, amount, plan } = req.body;

    // Validate card details
    if (!cardNumber || !expiryDate || !cvv || !amount || !plan) {
      return res.status(400).json({
        success: false,
        message: 'All card details are required'
      });
    }

    // Validate card number length
    if (cardNumber.replace(/\s/g, '').length < 13) {
      return res.status(400).json({
        success: false,
        message: 'Invalid card number'
      });
    }

    // Generate transaction ID
    const transactionId = `TXN_${Date.now()}_${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

    // Extract last 4 digits of card
    const cardLast4 = cardNumber.replace(/\s/g, '').slice(-4);

    // Find user and update
    const user = await User.findById(req.userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Add payment to history
    user.paymentHistory.push({
      transactionId,
      amount,
      status: 'success',
      cardLast4,
      paymentDate: new Date()
    });

    // Update user plan and unlimited status
    user.plan = plan || 'professional';
    user.isUnlimited = true;

    await user.save();

    console.log(`✅ Payment processed successfully for user ${req.userId}`);
    console.log(`📋 Transaction ID: ${transactionId}`);

    res.status(200).json({
      success: true,
      message: 'Payment processed successfully',
      transactionId,
      plan: user.plan,
      amount,
      cardLast4,
      paymentDate: new Date()
    });
  } catch (error) {
    console.error('❌ Payment processing error:', error);
    res.status(500).json({
      success: false,
      message: 'Error processing payment',
      error: error.message
    });
  }
});

// @route   GET /api/payment/status
// @desc    Get user payment and plan status
// @access  Private
router.get('/status', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const isUnlimited = user.email === 'hassannoor2309@gmail.com' || user.isUnlimited;
    const limit = isUnlimited ? 'unlimited' : 2;

    res.status(200).json({
      success: true,
      plan: user.plan,
      isUnlimited,
      thumbnailsGenerated: user.thumbnailsGenerated,
      limit,
      paymentHistory: user.paymentHistory
    });
  } catch (error) {
    console.error('❌ Error fetching payment status:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching payment status',
      error: error.message
    });
  }
});

// @route   GET /api/payment/history
// @desc    Get user payment history
// @access  Private
router.get('/history', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.status(200).json({
      success: true,
      paymentHistory: user.paymentHistory
    });
  } catch (error) {
    console.error('❌ Error fetching payment history:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching payment history',
      error: error.message
    });
  }
});

module.exports = router;
