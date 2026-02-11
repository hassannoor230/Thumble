const Thumbnail = require('../models/Thumbnail');
const mongoose = require('mongoose');
const path = require('path');
const fs = require('fs');

/* ─────────────────────────────
   GET Thumbnail by ID
───────────────────────────── */
exports.getThumbnailById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid thumbnail ID',
      });
    }

    const thumbnail = await Thumbnail.findById(id);

    if (!thumbnail) {
      return res.status(404).json({
        success: false,
        message: 'Thumbnail not found',
      });
    }

    res.status(200).json({ success: true, thumbnail });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch thumbnail',
    });
  }
};

/* ─────────────────────────────
   GENERATE Thumbnail (WORKING)
───────────────────────────── */
exports.generateThumbnail = async (req, res) => {
  try {
    const { title, userPrompt, aspectRatio, style, colorScheme } = req.body;

    if (!title) {
      return res.status(400).json({
        success: false,
        message: 'Title is required',
      });
    }

    // 👇 copy default image with unique name
    const fileName = `thumbnail_${Date.now()}.jpg`;
    const sourcePath = path.join(__dirname, '../uploads/default-thumbnail.jpg');
    const targetPath = path.join(__dirname, '../uploads', fileName);

    fs.copyFileSync(sourcePath, targetPath);

    const thumbnail = await Thumbnail.create({
      title,
      userPrompt,
      aspectRatio,
      style,
      colorScheme,
      imageUrl: `/uploads/${fileName}`,
    });

    res.status(201).json({
      success: true,
      thumbnail,
    });
  } catch (err) {
    console.error('❌ Generate Error:', err);
    res.status(500).json({
      success: false,
      message: 'Thumbnail generation failed',
    });
  }
};
