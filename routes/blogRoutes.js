const express = require('express');
const {
  getAllBlogs,
  getBlogById,
  getMyBlogs,
  createBlog,
  updateBlog,
  deleteBlog,
} = require('../controllers/blogController');
const authMiddleware = require('../middleware/authMiddleware');
const isAdmin = require('../middleware/isAdmin');

const router = express.Router();

// Public routes (accessible to both user and admin)
router.get('/', getAllBlogs);
router.get('/my', authMiddleware, getMyBlogs);
router.get('/:id', getBlogById);

// Admin-only routes (protected by authMiddleware and isAdmin)
router.post('/', authMiddleware, isAdmin, createBlog);
router.put('/:id', authMiddleware, isAdmin, updateBlog);
router.delete('/:id', authMiddleware, isAdmin, deleteBlog);

module.exports = router;
