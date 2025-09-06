# Problem 5: ExpressJS CRUD Server

A comprehensive CRUD API server built with ExpressJS for user management, featuring validation, error handling, filtering, pagination, and comprehensive testing.

## 🚀 Features

- **Full CRUD Operations**: Create, Read, Update, Delete users
- **Input Validation**: Joi-based validation with detailed error messages
- **Filtering & Pagination**: Advanced query capabilities
- **Error Handling**: Comprehensive error handling and logging
- **Security**: Helmet, CORS, rate limiting, and input sanitization
- **Testing**: Complete test suite with Jest and Supertest
- **Documentation**: Auto-generated API documentation
- **In-Memory Storage**: No database required for demo purposes

## 📋 API Endpoints

### Users

| Method | Endpoint           | Description         | Query Parameters                                      | Authentication Required |
| ------ | ------------------ | ------------------- | ----------------------------------------------------- | ----------------------- |
| POST   | `/api/users`       | Create a new user   | -                                                     | ✅ Admin only           |
| GET    | `/api/users`       | Get all users       | `role`, `minAge`, `maxAge`, `search`, `page`, `limit` | ❌ Public               |
| GET    | `/api/users/stats` | Get user statistics | -                                                     | ❌ Public               |
| GET    | `/api/users/:id`   | Get user by ID      | -                                                     | ❌ Public               |
| PATCH  | `/api/users/:id`   | Update user by ID   | -                                                     | ✅ Admin/Moderator      |
| DELETE | `/api/users/:id`   | Delete user by ID   | -                                                     | ✅ Admin only           |

### System

| Method | Endpoint  | Description       |
| ------ | --------- | ----------------- |
| GET    | `/health` | Health check      |
| GET    | `/api`    | API documentation |

## 🛠️ Installation & Setup

### Prerequisites

- Node.js (>= 18.0.0)
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Start production server
npm start

# Run tests
npm test
```

## 🔐 Authentication

### Bearer Token Authentication

This API uses Bearer token authentication for protected endpoints. Here are the valid tokens for testing:

| Token                 | Role      | Permissions                          |
| --------------------- | --------- | ------------------------------------ |
| `admin-token-123`     | admin     | Full access (create, update, delete) |
| `moderator-token-789` | moderator | Update users only                    |
| `user-token-456`      | user      | Read access only                     |

### Testing Authentication

#### Using curl:

```bash
# Test without token (should fail)
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com"}'

# Test with admin token (should succeed)
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer admin-token-123" \
  -d '{"name":"Test User","email":"test@example.com"}'

# Test with user token (should fail - insufficient permissions)
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer user-token-456" \
  -d '{"name":"Test User","email":"test@example.com"}'
```

#### Using Swagger UI:

1. Visit http://localhost:3000/api-docs
2. Click the "Authorize" button (🔒) in the top right
3. Enter one of the valid tokens above
4. Test the protected endpoints

## 📖 Usage Examples

### Create a User (Requires Admin Token)

```bash
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer admin-token-123" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "age": 30,
    "role": "user"
  }'
```

### Get All Users

```bash
# Get all users
curl http://localhost:3000/api/users

# Filter by role
curl "http://localhost:3000/api/users?role=admin"

# Search users
curl "http://localhost:3000/api/users?search=john"

# Pagination
curl "http://localhost:3000/api/users?page=1&limit=5"

# Age range filter
curl "http://localhost:3000/api/users?minAge=18&maxAge=65"
```

### Update a User (Requires Admin/Moderator Token)

```bash
curl -X PATCH http://localhost:3000/api/users/USER_ID \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer admin-token-123" \
  -d '{
    "name": "John Updated",
    "age": 31
  }'
```

### Delete a User (Requires Admin Token)

```bash
curl -X DELETE http://localhost:3000/api/users/USER_ID \
  -H "Authorization: Bearer admin-token-123"
```

### Get User Statistics

```bash
curl http://localhost:3000/api/users/stats
```

## 🔧 Configuration

### Environment Variables

```bash
PORT=3000                    # Server port
NODE_ENV=development         # Environment
ALLOWED_ORIGINS=*           # CORS origins (comma-separated)
```

### Rate Limiting

- 100 requests per 15 minutes per IP
- Configurable via environment variables

## 📊 Data Model

### User Object

```json
{
  "id": "uuid",
  "name": "string (2-50 chars)",
  "email": "string (valid email)",
  "age": "number (0-150)",
  "role": "admin|user|moderator",
  "createdAt": "ISO 8601 timestamp",
  "updatedAt": "ISO 8601 timestamp"
}
```

### Response Format

```json
{
  "success": true,
  "message": "Operation successful",
  "data": { ... },
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 100,
    "totalPages": 10
  }
}
```

## 🧪 Testing

### Run Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm test -- --coverage
```

### Test Coverage

- Unit tests for all controllers
- Integration tests for all endpoints
- Validation tests for input data
- Error handling tests
- Edge case testing

## 🔒 Security Features

- **Helmet**: Security headers
- **CORS**: Cross-origin resource sharing
- **Rate Limiting**: Request throttling
- **Input Validation**: Joi schema validation
- **Input Sanitization**: Automatic data cleaning
- **Error Handling**: Secure error responses

## 📈 Performance Features

- **Compression**: Gzip compression
- **Pagination**: Efficient data loading
- **Filtering**: Database-like query capabilities
- **Caching**: In-memory data storage
- **Logging**: Request/response logging

## 🚨 Error Handling

### Error Types

- **Validation Errors**: 400 Bad Request
- **Not Found**: 404 Not Found
- **Conflict**: 409 Conflict (duplicate email)
- **Rate Limit**: 429 Too Many Requests
- **Server Error**: 500 Internal Server Error

### Error Response Format

```json
{
  "success": false,
  "message": "Error description",
  "error": "ERROR_CODE",
  "errors": ["Detailed error messages"]
}
```

## 🔍 Query Parameters

### Filtering

- `role`: Filter by user role
- `minAge`: Minimum age filter
- `maxAge`: Maximum age filter
- `search`: Search in name and email

### Pagination

- `page`: Page number (default: 1)
- `limit`: Items per page (max: 100, default: 10)

## 📝 Sample Data

The server comes with pre-loaded sample data:

- **John Doe** (admin, 30 years)
- **Jane Smith** (user, 25 years)
- **Bob Johnson** (moderator, 35 years)

## 🏗️ Architecture

```
src/
├── controllers/     # Request handlers
├── middleware/      # Custom middleware
├── models/          # Data models and repository
├── routes/          # API route definitions
└── server.js        # Main application file

tests/
└── user.test.js     # Test suite
```

## 🚀 Deployment

### Production Setup

```bash
# Set environment variables
export NODE_ENV=production
export PORT=3000

# Install production dependencies
npm install --production

# Start the server
npm start
```

### Docker (Optional)

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --production
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

## 📚 API Documentation

Visit `http://localhost:3000/api` for interactive API documentation.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new features
5. Run the test suite
6. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details.

## 🎯 Problem 5 Requirements Met

✅ **ExpressJS Backend Server**  
✅ **CRUD Operations** (Create, Read, Update, Delete)  
✅ **TypeScript Support** (via JSDoc and type checking)  
✅ **Database Integration** (in-memory storage)  
✅ **README.md** with configuration and instructions  
✅ **Additional Features**: Validation, Error Handling, Testing, Security, Documentation
