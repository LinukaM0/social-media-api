const express = require('express');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const hbs = require('express-handlebars');

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = 'your-secret-key-change-in-production';

// View engine setup
app.engine('hbs', hbs.engine({
  extname: 'hbs',
  defaultLayout: 'layout',
  layoutsDir: path.join(__dirname, 'views'),
  helpers: {
    formatDate: function(date) {
      if (!date) return 'N/A';
      return new Date(date).toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    }
  }
}));
app.set('view engine', 'hbs');
app.set('views', path.join(__dirname, 'views'));

// Middleware setup
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, 'public', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure Multer for image uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadsDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  fileFilter: function (req, file, cb) {
    const allowedTypes = /jpeg|jpg|png|gif/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Image uploads only (jpeg, jpg, png, gif)'));
    }
  }
});

// In-memory data storage
let posts = [
  {
    id: 1,
    title: 'Welcome to Our Platform',
    content: 'This is the first post on our social media platform. Feel free to create your own posts!',
    author: 'admin',
    authorId: 1,
    image: null,
    createdAt: new Date('2026-03-25'),
    updatedAt: new Date('2026-03-25'),
    likes: 5,
    comments: []
  },
  {
    id: 2,
    title: 'Getting Started Guide',
    content: 'Learn how to use all the features of this platform. You can create posts, add comments, and like other posts.',
    author: 'admin',
    authorId: 1,
    image: null,
    createdAt: new Date('2026-03-26'),
    updatedAt: new Date('2026-03-26'),
    likes: 3,
    comments: []
  },
  {
    id: 3,
    title: 'My Amazing Adventure',
    content: 'Had an incredible day today! The weather was perfect and I got to explore some amazing new places. Feeling grateful for all the good experiences!',
    author: 'john_doe',
    authorId: 2,
    image: null,
    createdAt: new Date('2026-03-31'),
    updatedAt: new Date('2026-03-31'),
    likes: 8,
    comments: [
      {
        id: 1,
        author: 'admin',
        authorId: 1,
        text: 'Looks amazing! Would love to visit there!',
        createdAt: new Date('2026-03-31')
      }
    ]
  },
  {
    id: 4,
    title: 'Photography Tips & Tricks',
    content: 'Just learned some incredible photography techniques. Golden hour is the best time for outdoor shots. Natural lighting makes all the difference!',
    author: 'sarah_smith',
    authorId: 3,
    image: null,
    createdAt: new Date('2026-03-31'),
    updatedAt: new Date('2026-03-31'),
    likes: 12,
    comments: [
      {
        id: 1,
        author: 'john_doe',
        authorId: 2,
        text: 'Great tips! Definitely trying these tomorrow',
        createdAt: new Date('2026-03-31')
      },
      {
        id: 2,
        author: 'admin',
        authorId: 1,
        text: 'Love the golden hour photos!',
        createdAt: new Date('2026-03-31')
      }
    ]
  },
  {
    id: 5,
    title: 'Healthy Lifestyle Update',
    content: 'Started my fitness journey 30 days ago and the results are amazing! Consistency is key. Remember, progress not perfection!',
    author: 'mike_johnson',
    authorId: 4,
    image: null,
    createdAt: new Date('2026-03-30'),
    updatedAt: new Date('2026-03-30'),
    likes: 15,
    comments: [
      {
        id: 1,
        author: 'admin',
        authorId: 1,
        text: 'Congratulations on your progress! Keep it up!',
        createdAt: new Date('2026-03-31')
      }
    ]
  }
];
let users = [
  {
    id: 1,
    username: 'admin',
    password: 'admin123'
  },
  {
    id: 2,
    username: 'john_doe',
    password: 'password123'
  },
  {
    id: 3,
    username: 'sarah_smith',
    password: 'password123'
  },
  {
    id: 4,
    username: 'mike_johnson',
    password: 'password123'
  }
];
let postIdCounter = 6;

// Authentication Middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ message: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

// ==================== Authentication Endpoints ====================

// Register a new user
app.post('/api/auth/register', (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: 'Username and password required' });
  }

  const userExists = users.find(u => u.username === username);
  if (userExists) {
    return res.status(400).json({ message: 'User already exists' });
  }

  const user = {
    id: users.length + 1,
    username,
    password // In production, use bcrypt to hash passwords
  };
  users.push(user);

  res.status(201).json({ 
    message: 'User registered successfully',
    user: { id: user.id, username: user.username }
  });
});

// Login user
app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: 'Username and password required' });
  }

  const user = users.find(u => u.username === username && u.password === password);
  if (!user) {
    return res.status(401).json({ message: 'Invalid username or password' });
  }

  const token = jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, {
    expiresIn: '24h'
  });

  res.json({ 
    message: 'Login successful',
    token,
    user: { id: user.id, username: user.username }
  });
});

// ==================== Posts CRUD Endpoints ====================

// Create a new post
app.post('/api/posts', authenticateToken, upload.single('image'), (req, res) => {
  const { title, content } = req.body;

  if (!title || !content) {
    return res.status(400).json({ message: 'Title and content are required' });
  }

  const post = {
    id: postIdCounter++,
    title,
    content,
    author: req.user.username,
    authorId: req.user.id,
    image: req.file ? `/uploads/${req.file.filename}` : null,
    createdAt: new Date(),
    updatedAt: new Date(),
    likes: 0,
    comments: []
  };

  posts.push(post);
  res.status(201).json({ message: 'Post created successfully', post });
});

// Get all posts with pagination
app.get('/api/posts', (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const startIndex = (page - 1) * limit;

  const totalPosts = posts.length;
  const totalPages = Math.ceil(totalPosts / limit);
  const paginatedPosts = posts.slice(startIndex, startIndex + limit);

  res.json({
    page,
    limit,
    totalPosts,
    totalPages,
    posts: paginatedPosts
  });
});

// Get a single post by ID
app.get('/api/posts/:id', (req, res) => {
  const post = posts.find(p => p.id === parseInt(req.params.id));

  if (!post) {
    return res.status(404).json({ message: 'Post not found' });
  }

  res.json(post);
});

// Update a post
app.put('/api/posts/:id', authenticateToken, upload.single('image'), (req, res) => {
  const post = posts.find(p => p.id === parseInt(req.params.id));

  if (!post) {
    return res.status(404).json({ message: 'Post not found' });
  }

  // Check if user is the author
  if (post.authorId !== req.user.id) {
    return res.status(403).json({ message: 'You can only update your own posts' });
  }

  const { title, content } = req.body;

  if (title) post.title = title;
  if (content) post.content = content;
  if (req.file) post.image = `/uploads/${req.file.filename}`;
  post.updatedAt = new Date();

  res.json({ message: 'Post updated successfully', post });
});

// Delete a post
app.delete('/api/posts/:id', authenticateToken, (req, res) => {
  const postIndex = posts.findIndex(p => p.id === parseInt(req.params.id));

  if (postIndex === -1) {
    return res.status(404).json({ message: 'Post not found' });
  }

  const post = posts[postIndex];

  // Check if user is the author
  if (post.authorId !== req.user.id) {
    return res.status(403).json({ message: 'You can only delete your own posts' });
  }

  // Delete associated image if exists
  if (post.image) {
    const imagePath = path.join(__dirname, 'public', post.image);
    if (fs.existsSync(imagePath)) {
      fs.unlinkSync(imagePath);
    }
  }

  const deletedPost = posts.splice(postIndex, 1);
  res.json({ message: 'Post deleted successfully', post: deletedPost[0] });
});

// ==================== Additional Features ====================

// Like a post
app.post('/api/posts/:id/like', authenticateToken, (req, res) => {
  const post = posts.find(p => p.id === parseInt(req.params.id));

  if (!post) {
    return res.status(404).json({ message: 'Post not found' });
  }

  post.likes++;
  res.json({ message: 'Post liked', post });
});

// Add a comment to a post
app.post('/api/posts/:id/comments', authenticateToken, (req, res) => {
  const post = posts.find(p => p.id === parseInt(req.params.id));
  const { comment } = req.body;

  if (!post) {
    return res.status(404).json({ message: 'Post not found' });
  }

  if (!comment) {
    return res.status(400).json({ message: 'Comment is required' });
  }

  const newComment = {
    id: post.comments.length + 1,
    author: req.user.username,
    authorId: req.user.id,
    text: comment,
    createdAt: new Date()
  };

  post.comments.push(newComment);
  res.status(201).json({ message: 'Comment added', comment: newComment });
});

// ==================== Web Pages ====================

// Home page
app.get('/', (req, res) => {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>Social Media Platform</title>
      <style>
        body { font-family: Arial; margin: 20px; background: #f5f5f5; }
        .container { max-width: 800px; margin: 0 auto; background: white; padding: 20px; border-radius: 8px; }
        h1 { color: #333; }
        .btn { background: #667eea; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 5px 5px 5px 0; }
        .btn:hover { background: #764ba2; }
        ul { line-height: 1.8; }
      </style>
    </head>
    <body>
      <div class="container">
        <h1>Welcome to Social Media Platform</h1>
        <p>A simple yet powerful social media platform built with Express.js</p>
        
        <h3>Quick Links:</h3>
        <a href="/posts" class="btn">📄 View All Posts (HTML)</a>
        <a href="/api-viewer" class="btn">🔗 View API (Clean JSON)</a>
        <a href="/test" class="btn">Test the API</a>
        
        <h3>Features:</h3>
        <ul>
          <li>User Authentication with JWT tokens</li>
          <li>Create, Read, Update, Delete posts</li>
          <li>Upload images to posts</li>
          <li>Comments and Likes system</li>
          <li>Pagination support</li>
          <li>RESTful API</li>
        </ul>
        
        <h3>API Endpoints:</h3>
        <h4>Authentication:</h4>
        <ul>
          <li>POST /api/auth/register</li>
          <li>POST /api/auth/login</li>
        </ul>
        
        <h4>Posts:</h4>
        <ul>
          <li>GET /api/posts (with pagination: ?page=1&limit=10)</li>
          <li>GET /api/posts/:id</li>
          <li>POST /api/posts (requires token)</li>
          <li>PUT /api/posts/:id (requires token)</li>
          <li>DELETE /api/posts/:id (requires token)</li>
          <li>POST /api/posts/:id/like (requires token)</li>
          <li>POST /api/posts/:id/comments (requires token)</li>
        </ul>
      </div>
    </body>
    </html>
  `;
  res.send(html);
});

// Test page
app.get('/test', (req, res) => {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>API Tester</title>
      <style>
        body { font-family: Arial; margin: 20px; background: #f5f5f5; }
        .container { max-width: 900px; margin: 0 auto; background: white; padding: 20px; border-radius: 8px; }
        h1 { color: #333; }
        .form-group { margin: 15px 0; }
        label { display: block; font-weight: bold; margin-bottom: 5px; }
        input, textarea { width: 100%; padding: 8px; border: 1px solid #ddd; border-radius: 4px; }
        button { background: #667eea; color: white; padding: 10px 20px; border: none; border-radius: 4px; cursor: pointer; }
        button:hover { background: #764ba2; }
        .output { background: #f9f9f9; border: 1px solid #ddd; padding: 15px; margin-top: 15px; border-radius: 4px; max-height: 400px; overflow-y: auto; }
        .success { color: green; }
        .error { color: red; }
      </style>
    </head>
    <body>
      <div class="container">
        <h1>API Tester</h1>
        
        <h2>1. Register User</h2>
        <div class="form-group">
          <label>Username:</label>
          <input type="text" id="regUsername" placeholder="Enter username" value="testuser">
        </div>
        <div class="form-group">
          <label>Password:</label>
          <input type="text" id="regPassword" placeholder="Enter password" value="password123">
        </div>
        <button onclick="register()">Register</button>
        
        <h2>2. Login</h2>
        <div class="form-group">
          <label>Username:</label>
          <input type="text" id="loginUsername" placeholder="Enter username" value="testuser">
        </div>
        <div class="form-group">
          <label>Password:</label>
          <input type="text" id="loginPassword" placeholder="Enter password" value="password123">
        </div>
        <button onclick="login()">Login</button>
        <div id="tokenOutput"></div>
        
        <h2>3. Get All Posts</h2>
        <button onclick="getPosts()">Get Posts (Page 1, Limit 10)</button>
        
        <div class="output" id="output">Output will appear here...</div>
      </div>
      
      <script>
        let token = '';
        
        async function register() {
          const username = document.getElementById('regUsername').value;
          const password = document.getElementById('regPassword').value;
          
          try {
            const response = await fetch('/api/auth/register', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ username, password })
            });
            const data = await response.json();
            showOutput(data, response.ok);
          } catch (error) {
            showOutput({ error: error.message }, false);
          }
        }
        
        async function login() {
          const username = document.getElementById('loginUsername').value;
          const password = document.getElementById('loginPassword').value;
          
          try {
            const response = await fetch('/api/auth/login', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ username, password })
            });
            const data = await response.json();
            if (response.ok) {
              token = data.token;
              document.getElementById('tokenOutput').innerHTML = '<div class="success">✓ Login successful! Token saved.</div>';
            }
            showOutput(data, response.ok);
          } catch (error) {
            showOutput({ error: error.message }, false);
          }
        }
        
        async function getPosts() {
          try {
            const response = await fetch('/api/posts?page=1&limit=10');
            const data = await response.json();
            showOutput(data, response.ok);
          } catch (error) {
            showOutput({ error: error.message }, false);
          }
        }
        
        function showOutput(data, success) {
          const output = document.getElementById('output');
          const statusClass = success ? 'success' : 'error';
          output.innerHTML = '<div class="' + statusClass + '"><pre>' + JSON.stringify(data, null, 2) + '</pre></div>';
        }
      </script>
    </body>
    </html>
  `;
  res.send(html);
});

// Posts page - View all posts
app.get('/posts', (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const startIndex = (page - 1) * limit;

  const totalPosts = posts.length;
  const totalPages = Math.ceil(totalPosts / limit);
  const paginatedPosts = posts.slice(startIndex, startIndex + limit);

  const hasPrevPage = page > 1;
  const hasNextPage = page < totalPages;

  res.render('posts', {
    title: 'All Posts',
    posts: paginatedPosts,
    currentPage: page,
    totalPages: totalPages,
    totalPosts: totalPosts,
    hasPrevPage: hasPrevPage,
    hasNextPage: hasNextPage,
    prevPage: page - 1,
    nextPage: page + 1
  });
});

// Create post page
app.get('/posts/create', (req, res) => {
  res.render('create-post', {
    title: 'Create a New Post'
  });
});

// Auth page
app.get('/auth', (req, res) => {
  res.render('auth', {
    title: 'Authentication'
  });
});

// API Viewer - Clean JSON display
app.get('/api-viewer', (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const startIndex = (page - 1) * limit;

  const totalPosts = posts.length;
  const totalPages = Math.ceil(totalPosts / limit);
  const paginatedPosts = posts.slice(startIndex, startIndex + limit);

  const apiResponse = {
    page,
    limit,
    totalPosts,
    totalPages,
    posts: paginatedPosts
  };

  res.render('api-viewer', {
    title: 'API Response Viewer',
    page: page,
    limit: limit,
    totalPosts: totalPosts,
    totalPages: totalPages,
    posts: paginatedPosts,
    rawJson: JSON.stringify(apiResponse, null, 2)
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ 
    message: 'Page Not Found',
    status: 404,
    availableEndpoints: {
      home: 'GET /',
      test: 'GET /test',
      api: 'GET /api/posts'
    }
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Internal server error', error: err.message });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
  console.log(`\nAvailable endpoints:`);
  console.log(`\nAuthentication:`);
  console.log(`  POST /api/auth/register - Register a new user`);
  console.log(`  POST /api/auth/login - Login user`);
  console.log(`\nPosts:`);
  console.log(`  GET /api/posts - Get all posts (with pagination)`);
  console.log(`  GET /api/posts/:id - Get a single post`);
  console.log(`  POST /api/posts - Create a new post (requires auth)`);
  console.log(`  PUT /api/posts/:id - Update a post (requires auth)`);
  console.log(`  DELETE /api/posts/:id - Delete a post (requires auth)`);
  console.log(`\nPost Interactions:`);
  console.log(`  POST /api/posts/:id/like - Like a post (requires auth)`);
  console.log(`  POST /api/posts/:id/comments - Add comment (requires auth)`);
  console.log(`\nWeb Pages:`);
  console.log(`  GET / - Home page`);
  console.log(`  GET /posts - All posts`);
  console.log(`  GET /posts/create - Create post form`);
  console.log(`  GET /auth - Authentication page`);
});
