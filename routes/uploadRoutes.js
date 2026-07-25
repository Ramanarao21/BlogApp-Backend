const express = require('express');
const { upload } = require('../config/cloudinary');
const authMiddleware = require('../middleware/authMiddleware');
const router = express.Router();

router.post('/', authMiddleware, upload.single('image'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }
    return res.json({ imageUrl: req.file.path });
  } catch (error) {
    console.error('Upload error:', error.message);
    return res.status(500).json({ message: 'Server error during upload' });
  }
});

module.exports = router;
