const mongoose = require('mongoose');

const thumbnailSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    userPrompt: {
      type: String,
      default: '',
    },
    aspectRatio: {
      type: String,
      default: '16:9',
    },
    style: {
      type: String,
      default: 'Bold & Graphic',
    },
    colorScheme: {
      type: String,
      default: 'Vibrant',
    },
    imageUrl: {
      type: String,
      default: '',
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Thumbnail', thumbnailSchema);
