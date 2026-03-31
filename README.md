# Social Media Platform - Express.js Lab Project

A fully-featured social media backend built with Express.js featuring user authentication, post management, image uploads, and more.

## Features

✅ **User Authentication** - Secure login/registration with JWT tokens  
✅ **CRUD Operations** - Create, read, update, delete posts  
✅ **Image Upload** - Upload images with posts  
✅ **Middleware** - JWT authentication middleware  
✅ **Template Engine** - Dynamic HTML with Handlebars  
✅ **Pagination** - Browse posts with pagination  
✅ **Comments & Likes** - Interact with posts  
✅ **RESTful API** - Full REST API endpoints  

## Installation

### Prerequisites
- Node.js (v14 or higher)
- npm

### Setup

1. Install dependencies:
```bash
npm install
```

2. Start the server:
```bash
npm start
# or for development with auto-reload:
npm run dev
```

3. Open in browser:
```
http://localhost:3000
```

## Project Structure

```
Lab-06/
├── server.js                    # Main Express application
├── views/                       # Handlebars templates
│   ├── layout.hbs             # Base layout template
│   ├── index.hbs              # Home page
│   ├── posts.hbs              # Posts listing with pagination
│   ├── create-post.hbs        # Create post form
│   ├── auth.hbs               # Login/Register forms
│   └── 404.hbs                # 404 error page
├── public/                      # Static files
│   └── uploads/               # User uploaded images
├── package.json               # Project dependencies
└── README.md                  # This file
```

## API Documentation

### Authentication Endpoints

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "username": "john_doe",
  "password": "securepassword123"
}
```

**Response:**
```json
{
  "message": "User registered successfully",
  "user": {
    "id": 1,
    "username": "john_doe"
  }
}
```

#### Login User
```http
POST /api/auth/login
Content-Type: application/json

{
  "username": "john_doe",
  "password": "securepassword123"
}
```

**Response:**
```json
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "username": "john_doe"
  }
}
```

### Posts Endpoints

#### Get All Posts (with Pagination)
```http
GET /api/posts?page=1&limit=10
```

**Response:**
```json
{
  "page": 1,
  "limit": 10,
  "totalPosts": 25,
  "totalPages": 3,
  "posts": [
    {
      "id": 1,
      "title": "My First Post",
      "content": "This is the content...",
      "author": "john_doe",
      "authorId": 1,
      "image": "/uploads/timestamp-image.jpg",
      "createdAt": "2026-03-31T10:30:00.000Z",
      "updatedAt": "2026-03-31T10:30:00.000Z",
      "likes": 5,
      "comments": []
    }
  ]
}
```

#### Get Single Post
```http
GET /api/posts/:id
```

#### Create Post (Requires Authentication)
```http
POST /api/posts
Authorization: Bearer <token>
Content-Type: multipart/form-data

title: "My New Post"
content: "Post content here..."
image: <image_file> (optional)
```

#### Update Post (Requires Authentication)
```http
PUT /api/posts/:id
Authorization: Bearer <token>
Content-Type: multipart/form-data

title: "Updated Title" (optional)
content: "Updated content..." (optional)
image: <image_file> (optional)
```

#### Delete Post (Requires Authentication)
```http
DELETE /api/posts/:id
Authorization: Bearer <token>
```

### Post Interactions

#### Like a Post
```http
POST /api/posts/:id/like
Authorization: Bearer <token>
```

#### Add Comment
```http
POST /api/posts/:id/comments
Authorization: Bearer <token>
Content-Type: application/json

{
  "comment": "This is great!"
}
```

## Web Pages

- **Home** (`/`) - Platform overview and API documentation
- **Posts** (`/posts`) - View all posts with pagination
- **Create Post** (`/posts/create`) - Form to create new posts
- **Auth** (`/auth`) - Login and registration forms

## Usage Examples

### Using curl

#### Register
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"user1","password":"pass123"}'
```

#### Login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"user1","password":"pass123"}'
```

#### Create Post
```bash
curl -X POST http://localhost:3000/api/posts \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "title=My Post" \
  -F "content=This is my first post" \
  -F "image=@/path/to/image.jpg"
```

#### Get Posts
```bash
curl http://localhost:3000/api/posts?page=1&limit=5
```

### Using Postman

1. Import the endpoints into Postman
2. Set up a collection with the API endpoints
3. Use the "Bearer Token" authentication type
4. Test each endpoint with sample data

## Configuration

### JWT Secret
The default JWT secret is `your-secret-key-change-in-production`. 
**Change this in production!**

Edit `server.js` line 7:
```javascript
const JWT_SECRET = 'your-production-secret-key-here';
```

### Server Port
Default port is 3000. Change with environment variable:
```bash
PORT=8080 npm start
```

### File Upload Limits
Image types allowed: jpeg, jpg, png, gif
Edit the `fileFilter` in `server.js` to change restrictions.

## Development

### Auto-reload on Changes
Install nodemon:
```bash
npm install --save-dev nodemon
```

Update package.json scripts:
```json
"scripts": {
  "start": "node server.js",
  "dev": "nodemon server.js"
}
```

Run with:
```bash
npm run dev
```

## Error Handling

The API returns appropriate HTTP status codes:

- **200** - Success
- **201** - Created
- **400** - Bad Request
- **401** - Unauthorized
- **403** - Forbidden
- **404** - Not Found
- **500** - Server Error

## Security Notes

⚠️ **Important:** This is a learning project. For production:

1. Use bcrypt to hash passwords
2. Implement HTTPS
3. Add rate limiting
4. Implement CORS properly
5. Use environment variables for secrets
6. Add input validation (use libraries like joi or yup)
7. Implement proper error logging
8. Add request validation
9. Use a real database (MongoDB, PostgreSQL, etc.)
10. Implement proper session management

## Testing the API

Use any of these tools to test:
- **curl** - Command line
- **Postman** - GUI application
- **Thunder Client** - VS Code extension
- **REST Client** - VS Code extension

## Troubleshooting

### "Cannot find module 'express'"
Run: `npm install`

### "Port 3000 already in use"
Change port: `PORT=3001 npm start`

### "Images not uploading"
Check that `public/uploads/` directory exists and has write permissions

### "JWT token not working"
Ensure token is sent in Authorization header:
```
Authorization: Bearer your_token_here
```

## Future Enhancements

- [ ] Database integration (MongoDB/PostgreSQL)
- [ ] User profiles
- [ ] Follow/Unfollow system
- [ ] Direct messaging
- [ ] Notifications
- [ ] Search functionality
- [ ] Hashtags
- [ ] Real-time updates (Socket.io)
- [ ] Email verification
- [ ] Password reset

## License

MIT

## Author

Lab 06 - Advanced Frameworks Student Project

## References

1. [Express.js Documentation](https://expressjs.com/)
2. [JWT Introduction](https://jwt.io/introduction)
3. [Multer File Upload](https://github.com/expressjs/multer)
4. [Handlebars Documentation](https://handlebarsjs.com/)
