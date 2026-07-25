# ⚙️ Ink & Echo — Express API Server

> The secure, role-based REST API backend powering the Ink & Echo minimalist publishing platform.

This Node.js and Express server provides database operations, token-based authentication, access control verification, and image uploading to Cloudinary.

---

## 🎨 Core Backend Features

- **JWT Authentication**: Secure user registration and session management via signed tokens. Passwords are encrypted using `bcryptjs`.
- **Role-Based Access Control (RBAC)**: Enforces access tiers:
  - `user`: Read-only permissions for public routes.
  - `admin`: Full access to create articles. Can only update or delete articles they authored.
- **Cloudinary Image Upload Pipeline**: Secure multipart upload handling using `multer` and `multer-storage-cloudinary` to post images directly to the cloud.
- **Extended Mongoose Schema**: Native support for blog categories, tag lists, cover photos, and custom SEO-friendly URL slugs.
- **Robust Verification Suite**: Built-in automated integration test script (`verify.js`) to validate routes, token compliance, and RBAC rules.

---

## 🛠️ Tech Stack

- **Runtime Environment**: [Node.js](https://nodejs.org/) (v18+)
- **Web Framework**: [Express](https://expressjs.com/) (v5)
- **Database Wrapper**: [Mongoose ODM](https://mongoosejs.com/) for [MongoDB](https://www.mongodb.com/)
- **Authorization**: [JSON Web Tokens (JWT)](https://jwt.io/) & [BcryptJS](https://github.com/dcodeIO/bcrypt.js) for password hashing
- **Media Storage**: [Cloudinary SDK](https://cloudinary.com/) & [Multer](https://github.com/expressjs/multer) with [multer-storage-cloudinary](https://github.com/cpseager/multer-storage-cloudinary)

---

## 🚀 Getting Started

### 1. Installation

Navigate to the backend directory and install the required server packages:
```bash
npm install
```

---

### 2. Environment Variables Configuration

Create a `.env` file in the root of the `/backend` folder and populate it with the following configuration keys:
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key_for_signing_jwts

# Cloudinary Credentials
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

---

### 3. Server Scripts

- **Run Dev Server (with hot-reload via nodemon)**:
  ```bash
  npm run dev
  ```
- **Run Production Server**:
  ```bash
  npm start
  ```
- **Seed Database (initializes sample articles and default administrator)**:
  ```bash
  node seed.js
  ```
- **Execute E2E Integration & RBAC Tests**:
  ```bash
  node verify.js
  ```

---

## 📁 File Structure

- `/config/db.js`: Initializes database connection to MongoDB Atlas or local instance.
- `/config/cloudinary.js`: Configures Cloudinary account credentials and sets up the Multer storage engine parameters.
- `/models/User.js`: User model. Has password match methods and pre-save hooks to hash passwords.
- `/models/Blog.js`: Extended Blog schema mapping titles, contents, image links, categories, tags, slugs, and authors.
- `/middleware/authMiddleware.js`: Verifies JWTs in incoming `Authorization: Bearer` headers and attaches the verified user payload.
- `/middleware/isAdmin.js`: Protects administrative write/edit/delete endpoints.
- `/controllers/authController.js`: Registration and authentication logic.
- `/controllers/blogController.js`: CRUD logic (retrievals, owner updates, deletes, and author filters).
- `/routes/`: Express routers registering auth, blog, and media uploads.
- `/verify.js`: Verification test script.

---

## 🔒 API Endpoints & Specification

All API endpoints are prefixed with `/api`.

| Method | Route | Description | Input Body (JSON) / Headers | Success Response |
| :--- | :--- | :--- | :--- | :---: |
| **POST** | `/auth/signup` | Registers a new user or administrator | `{ name, email, password, role }` | `201 Created` |
| **POST** | `/auth/login` | Validates credentials and yields JWT | `{ email, password }` | `200 OK` |
| **GET** | `/blogs` | Retrieves list of all blogs | None | `200 OK` |
| **GET** | `/blogs/my` | Retrieves blogs authored by the logged-in user | `Authorization: Bearer <token>` | `200 OK` |
| **GET** | `/blogs/:id` | Retrieves detailed information of one blog | None | `200 OK` |
| **POST** | `/blogs` | Publishes a new article (Admin only) | `{ title, content, image, category, tags, slug }` + Bearer Token | `201 Created` |
| **PUT** | `/blogs/:id` | Updates details of an article (Owner only) | `{ title, content, image, category, tags, slug }` + Bearer Token | `200 OK` |
| **DELETE**| `/blogs/:id` | Deletes an article (Owner only) | `Authorization: Bearer <token>` | `200 OK` |
| **POST** | `/upload` | Uploads multipart file to Cloudinary | Form-data file under key `image` + Bearer Token | `200 OK` |
