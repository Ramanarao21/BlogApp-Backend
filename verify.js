const dotenv = require('dotenv');
dotenv.config();

process.env.PORT = '5055';
process.env.NODE_ENV = 'test';
if (!process.env.MONGO_URI) {
  process.env.MONGO_URI = 'mongodb://localhost:27017/blogapp_test';
}
if (!process.env.JWT_SECRET) {
  process.env.JWT_SECRET = 'test_jwt_secret_key_12345';
}

const mongoose = require('mongoose');
const { server } = require('./server');
const User = require('./models/User');
const Blog = require('./models/Blog');

const BASE_URL = 'http://localhost:5055/api';

// Simple assertion helper
function assert(condition, message) {
  if (!condition) {
    throw new Error(`Assertion Failed: ${message}`);
  }
}

async function runTests() {
  console.log('--- Starting Integration & RBAC Tests ---');
  
  // Wait a short moment for mongoose to connect
  await new Promise(resolve => setTimeout(resolve, 1500));

  if (mongoose.connection.readyState !== 1) {
    console.error('Error: Database connection is not ready. Make sure MongoDB is running locally.');
    process.exit(1);
  }

  try {
    // 1. Clean database
    console.log('Cleaning up existing test data...');
    await User.deleteMany({ email: /@test\.com$/ });
    await Blog.deleteMany({});

    let userToken = '';
    let admin1Token = '';
    let admin2Token = '';
    let admin1Id = '';
    let blogId = '';

    // 2. Test User Signup
    console.log('Testing: User Signup...');
    const userSignupRes = await fetch(`${BASE_URL}/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Regular User',
        email: 'user@test.com',
        password: 'password123',
        role: 'user'
      })
    });
    assert(userSignupRes.status === 201, `Expected 201, got ${userSignupRes.status}`);
    const userData = await userSignupRes.json();
    assert(userData.token !== undefined, 'User signup should return token');
    assert(userData.role === 'user', 'Role should be user');
    userToken = userData.token;

    // 3. Test Admin 1 Signup
    console.log('Testing: Admin 1 Signup...');
    const admin1SignupRes = await fetch(`${BASE_URL}/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Admin One',
        email: 'admin1@test.com',
        password: 'password123',
        role: 'admin'
      })
    });
    assert(admin1SignupRes.status === 201, `Expected 201, got ${admin1SignupRes.status}`);
    const admin1Data = await admin1SignupRes.json();
    assert(admin1Data.token !== undefined, 'Admin signup should return token');
    assert(admin1Data.role === 'admin', 'Role should be admin');
    admin1Token = admin1Data.token;
    admin1Id = admin1Data._id;

    // 4. Test Admin 2 Signup
    console.log('Testing: Admin 2 Signup...');
    const admin2SignupRes = await fetch(`${BASE_URL}/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Admin Two',
        email: 'admin2@test.com',
        password: 'password123',
        role: 'admin'
      })
    });
    assert(admin2SignupRes.status === 201, `Expected 201, got ${admin2SignupRes.status}`);
    const admin2Data = await admin2SignupRes.json();
    admin2Token = admin2Data.token;

    // 5. Test Login
    console.log('Testing: Login Validation...');
    const loginRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'user@test.com',
        password: 'password123'
      })
    });
    assert(loginRes.status === 200, `Expected 200, got ${loginRes.status}`);
    const loginData = await loginRes.json();
    assert(loginData.token !== undefined, 'Login should return token');

    // 6. Test Get All Blogs (should be empty initially)
    console.log('Testing: Get Blogs (Public Reading)...');
    const getBlogsRes = await fetch(`${BASE_URL}/blogs`);
    assert(getBlogsRes.status === 200, `Expected 200, got ${getBlogsRes.status}`);
    const blogs = await getBlogsRes.json();
    assert(Array.isArray(blogs), 'Blogs response must be an array');
    assert(blogs.length === 0, 'Initially blogs list must be empty');

    // 7. Test Create Blog as User (RBAC check: should fail)
    console.log('Testing: Create Blog as User (Should fail)...');
    const createBlogUserRes = await fetch(`${BASE_URL}/blogs`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${userToken}`
      },
      body: JSON.stringify({
        title: 'User Blog Title',
        content: 'This should not be allowed'
      })
    });
    assert(createBlogUserRes.status === 403, `Expected 403, got ${createBlogUserRes.status}`);

    // 8. Test Create Blog as Admin 1 (Should succeed)
    console.log('Testing: Create Blog as Admin 1 (Should succeed)...');
    const createBlogAdminRes = await fetch(`${BASE_URL}/blogs`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${admin1Token}`
      },
      body: JSON.stringify({
        title: 'Admin One Blog',
        content: 'Welcome to my first blog post.'
      })
    });
    assert(createBlogAdminRes.status === 201, `Expected 201, got ${createBlogAdminRes.status}`);
    const newBlog = await createBlogAdminRes.json();
    assert(newBlog._id !== undefined, 'Created blog should have an id');
    assert(newBlog.title === 'Admin One Blog', 'Title should match');
    assert(newBlog.author === admin1Id, 'Author should match admin1 id');
    blogId = newBlog._id;

    // 9. Test Get Single Blog
    console.log('Testing: Get Single Blog by ID...');
    const getSingleBlogRes = await fetch(`${BASE_URL}/blogs/${blogId}`);
    assert(getSingleBlogRes.status === 200, `Expected 200, got ${getSingleBlogRes.status}`);
    const fetchedBlog = await getSingleBlogRes.json();
    assert(fetchedBlog.title === 'Admin One Blog', 'Fetched blog title must match');
    assert(fetchedBlog.author.name === 'Admin One', 'Author field must be populated');

    // 10. Test Update Blog as User (RBAC check: should fail)
    console.log('Testing: Update Blog as User (Should fail)...');
    const updateBlogUserRes = await fetch(`${BASE_URL}/blogs/${blogId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${userToken}`
      },
      body: JSON.stringify({
        title: 'Malicious Update',
        content: 'Trying to update'
      })
    });
    assert(updateBlogUserRes.status === 403, `Expected 403, got ${updateBlogUserRes.status}`);

    // 11. Test Update Blog as Admin 2 (different admin, should fail)
    console.log('Testing: Update Blog as Admin 2 (Should fail since not author)...');
    const updateBlogAdmin2Res = await fetch(`${BASE_URL}/blogs/${blogId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${admin2Token}`
      },
      body: JSON.stringify({
        title: 'Another Admin Update',
        content: 'Trying to edit someone else\'s blog'
      })
    });
    assert(updateBlogAdmin2Res.status === 403, `Expected 403, got ${updateBlogAdmin2Res.status}`);

    // 12. Test Update Blog as Admin 1 (Author, should succeed)
    console.log('Testing: Update Blog as Author Admin (Should succeed)...');
    const updateBlogAdmin1Res = await fetch(`${BASE_URL}/blogs/${blogId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${admin1Token}`
      },
      body: JSON.stringify({
        title: 'Admin One Blog Updated',
        content: 'Updated content by author.'
      })
    });
    assert(updateBlogAdmin1Res.status === 200, `Expected 200, got ${updateBlogAdmin1Res.status}`);
    const updatedBlog = await updateBlogAdmin1Res.json();
    assert(updatedBlog.title === 'Admin One Blog Updated', 'Title should be updated');

    // 13. Test Delete Blog as Admin 2 (different admin, should fail)
    console.log('Testing: Delete Blog as Admin 2 (Should fail since not author)...');
    const deleteBlogAdmin2Res = await fetch(`${BASE_URL}/blogs/${blogId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${admin2Token}`
      }
    });
    assert(deleteBlogAdmin2Res.status === 403, `Expected 403, got ${deleteBlogAdmin2Res.status}`);

    // 14. Test Delete Blog as Admin 1 (Author, should succeed)
    console.log('Testing: Delete Blog as Author Admin (Should succeed)...');
    const deleteBlogAdmin1Res = await fetch(`${BASE_URL}/blogs/${blogId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${admin1Token}`
      }
    });
    assert(deleteBlogAdmin1Res.status === 200, `Expected 200, got ${deleteBlogAdmin1Res.status}`);

    // 15. Verify Delete (should return 404)
    console.log('Testing: Get Deleted Blog (Should return 404)...');
    const getDeletedRes = await fetch(`${BASE_URL}/blogs/${blogId}`);
    assert(getDeletedRes.status === 404, `Expected 404, got ${getDeletedRes.status}`);

    console.log('\n======================================');
    console.log(' ALL TESTS PASSED SUCCESSFULLY! ✅ ');
    console.log('======================================');

  } catch (error) {
    console.error('\n❌ TEST FAILED:', error.message);
  } finally {
    console.log('Closing server and database connections...');
    server.close();
    await mongoose.connection.close();
    console.log('Shutdown complete.');
  }
}

runTests();
