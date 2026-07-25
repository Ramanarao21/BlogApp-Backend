const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Blog = require('./models/Blog');

dotenv.config();

const AUTHOR_ID = '6a637e5b5456a0dbf07e661e';

const seedData = async () => {
  try {
    // Connect to database
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to database for seeding...');

    // 1. Ensure the specified author exists in the database
    let author = await User.findById(AUTHOR_ID);
    if (!author) {
      console.log(`Author with ID ${AUTHOR_ID} not found. Creating user...`);
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash('password123', salt);

      author = new User({
        _id: new mongoose.Types.ObjectId(AUTHOR_ID),
        name: 'Ramana Rao',
        email: 'ramana@example.com',
        password: hashedPassword,
        role: 'admin',
      });
      // Save directly, bypass standard hook since we manually hashed password
      await author.save({ validateBeforeSave: false });
      console.log('Author created successfully.');
    } else {
      console.log(`Author "${author.name}" already exists.`);
    }

    // 2. Clear existing blogs by this author to avoid duplicate entries
    console.log('Cleaning up existing blogs by this author...');
    await Blog.deleteMany({ author: AUTHOR_ID });

    // 3. Define blogs to seed
    const blogs = [
      {
        title: 'Mastering Node.js & Express APIs',
        content: 'Express is a minimal and flexible Node.js web application framework that provides a robust set of features for web and mobile applications. Combined with clean architecture, you can build reliable APIs that scale.',
        image: 'https://images.unsplash.com/photo-1510915228340-29c85a43dcfe?auto=format&fit=crop&w=800&q=80',
        author: AUTHOR_ID,
      },
      {
        title: 'Modeling Data with MongoDB & Mongoose',
        content: 'Mongoose provides a straight-forward, schema-based solution to model your application data. It includes built-in type casting, validation, query building, and business logic hooks out of the box.',
        image: 'https://images.unsplash.com/photo-1544383835-bda2bc66a55d?auto=format&fit=crop&w=800&q=80',
        author: AUTHOR_ID,
      },
      {
        title: 'JWT Authentication and API Security',
        content: 'JSON Web Tokens are an open, industry standard RFC 7519 method for representing claims securely between two parties. Implementing correct JWT signatures and hashing passwords with bcrypt ensures robust user accounts.',
        image: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=800&q=80',
        author: AUTHOR_ID,
      },
      {
        title: 'Designing Stunning Dashboards',
        content: 'Premium dashboards require sleek glassmorphism effects, harmonious color palettes, modern fonts, and smooth animations. Coupling this design system with backend statistics creates an immersive workspace.',
        image: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=800&q=80',
        author: AUTHOR_ID,
      }
    ];

    // 4. Save blogs
    console.log('Inserting seed blogs...');
    await Blog.insertMany(blogs);
    console.log('Database seeded successfully! 🎉');

    // Close connections
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
};

seedData();
