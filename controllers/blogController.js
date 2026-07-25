const Blog = require('../models/Blog');

// @desc    Get all blogs
// @route   GET /api/blogs
// @access  Public (Both user & admin)
const getAllBlogs = async (req, res) => {
  try {
    const blogs = await Blog.find({}).populate('author', 'name email role');
    return res.json(blogs);
  } catch (error) {
    console.error('Get all blogs error:', error.message);
    return res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get a single blog by ID
// @route   GET /api/blogs/:id
// @access  Public
const getBlogById = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id).populate('author', 'name email role');
    
    if (!blog) {
      return res.status(404).json({ message: 'Blog not found' });
    }

    return res.json(blog);
  } catch (error) {
    console.error('Get blog by id error:', error.message);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Blog not found' });
    }
    return res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Create a new blog
// @route   POST /api/blogs
// @access  Private/Admin
const createBlog = async (req, res) => {
  const { title, content, image, slug, category, tags } = req.body;

  if (!title || !content) {
    return res.status(400).json({ message: 'Please add title and content' });
  }

  try {
    const blog = new Blog({
      title,
      content,
      author: req.user._id,
      image: image || '',
      slug: slug || '',
      category: category || 'Technology',
      tags: tags || [],
    });

    const createdBlog = await blog.save();
    return res.status(201).json(createdBlog);
  } catch (error) {
    console.error('Create blog error:', error.message);
    return res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update a blog
// @route   PUT /api/blogs/:id
// @access  Private/Admin (Author only)
const updateBlog = async (req, res) => {
  const { title, content, image, slug, category, tags } = req.body;

  try {
    const blog = await Blog.findById(req.params.id);

    if (!blog) {
      return res.status(404).json({ message: 'Blog not found' });
    }

    // Check if the current user is the author
    if (blog.author.toString() !== req.user.id.toString()) {
      return res.status(403).json({ message: 'Access denied: You can only update your own blogs' });
    }

    blog.title = title || blog.title;
    blog.content = content || blog.content;
    if (image !== undefined) {
      blog.image = image;
    }
    if (slug !== undefined) {
      blog.slug = slug;
    }
    if (category !== undefined) {
      blog.category = category;
    }
    if (tags !== undefined) {
      blog.tags = tags;
    }

    const updatedBlog = await blog.save();
    return res.json(updatedBlog);
  } catch (error) {
    console.error('Update blog error:', error.message);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Blog not found' });
    }
    return res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Delete a blog
// @route   DELETE /api/blogs/:id
// @access  Private/Admin (Author only)
const deleteBlog = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);

    if (!blog) {
      return res.status(404).json({ message: 'Blog not found' });
    }

    // Check if the current user is the author
    if (blog.author.toString() !== req.user.id.toString()) {
      return res.status(403).json({ message: 'Access denied: You can only delete your own blogs' });
    }

    await Blog.deleteOne({ _id: req.params.id });
    return res.json({ message: 'Blog deleted successfully' });
  } catch (error) {
    console.error('Delete blog error:', error.message);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Blog not found' });
    }
    return res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get blogs written by the logged-in user
// @route   GET /api/blogs/my
// @access  Private
const getMyBlogs = async (req, res) => {
  try {
    const blogs = await Blog.find({ author: req.user._id }).populate('author', 'name email role');
    return res.json(blogs);
  } catch (error) {
    console.error('Get my blogs error:', error.message);
    return res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getAllBlogs,
  getBlogById,
  getMyBlogs,
  createBlog,
  updateBlog,
  deleteBlog,
};
