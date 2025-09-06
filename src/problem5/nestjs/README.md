# Problem 5: NestJS CRUD Server

A comprehensive CRUD API server built with NestJS featuring advanced validation, DTOs, authentication guards, role-based access control, and data transformation.

## 🚀 Features

- **Full CRUD Operations**: Create, Read, Update, Delete users
- **Advanced Validation**: class-validator with custom validation pipes
- **Data Transformation**: class-transformer with input/output DTOs
- **Authentication Guards**: Custom auth guard implementation
- **Role-Based Access Control**: Role guards and decorators
- **Swagger Documentation**: Auto-generated API documentation
- **Rate Limiting**: Built-in throttling protection
- **Error Handling**: Comprehensive error handling and logging
- **TypeScript**: Full TypeScript support with strict typing
- **Testing**: Complete e2e test suite

## 📋 API Endpoints

### Users

| Method | Endpoint       | Description                                 | Auth Required | Role Required   |
| ------ | -------------- | ------------------------------------------- | ------------- | --------------- |
| POST   | `/users`       | Create a new user                           | ✅            | Admin           |
| GET    | `/users`       | Get all users with filtering and pagination | ❌            | -               |
| GET    | `/users/stats` | Get user statistics                         | ❌            | -               |
| GET    | `/users/:id`   | Get user by ID                              | ❌            | -               |
| PATCH  | `/users/:id`   | Update user by ID                           | ✅            | Admin/Moderator |
| DELETE | `/users/:id`   | Delete user by ID                           | ✅            | Admin           |

### System

| Method | Endpoint  | Description               |
| ------ | --------- | ------------------------- |
| GET    | `/`       | Application information   |
| GET    | `/health` | Health check              |
| GET    | `/api`    | Swagger API documentation |

## 🛠️ Installation & Setup

### Prerequisites

- Node.js (>= 18.0.0)
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run start:dev

# Start production server
npm run start:prod

# Run tests
npm run test

# Run e2e tests
npm run test:e2e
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
curl -X POST http://localhost:3001/users \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com"}'

# Test with admin token (should succeed)
curl -X POST http://localhost:3001/users \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer admin-token-123" \
  -d '{"name":"Test User","email":"test@example.com"}'

# Test with user token (should fail - insufficient permissions)
curl -X POST http://localhost:3001/users \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer user-token-456" \
  -d '{"name":"Test User","email":"test@example.com"}'
```

#### Using Swagger UI:

1. Visit http://localhost:3001/api
2. Click the "Authorize" button (🔒) in the top right
3. Enter one of the valid tokens above
4. Test the protected endpoints

## 📖 Usage Examples

### Create a User (Requires Admin Token)

```bash
curl -X POST http://localhost:3001/users \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer admin-token-123" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "age": 30,
    "role": "user"
  }'
```

### Get All Users (Public - No Auth Required)

```bash
# Get all users
curl http://localhost:3001/users

# Filter by role
curl "http://localhost:3001/users?role=admin"

# Search users
curl "http://localhost:3001/users?search=john"

# Pagination
curl "http://localhost:3001/users?page=1&limit=5"

# Age range filter
curl "http://localhost:3001/users?minAge=18&maxAge=65"
```

### Update a User (Requires Admin/Moderator Token)

```bash
curl -X PATCH http://localhost:3001/users/USER_ID \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer admin-token-123" \
  -d '{
    "name": "John Updated",
    "age": 31
  }'
```

### Delete a User (Requires Admin Token)

```bash
curl -X DELETE http://localhost:3001/users/USER_ID \
  -H "Authorization: Bearer admin-token-123"
```

### Get User Statistics (Public - No Auth Required)

```bash
curl http://localhost:3001/users/stats
```

## 🔧 Configuration

### Environment Variables

```bash
PORT=3001                    # Server port
NODE_ENV=development         # Environment
ALLOWED_ORIGINS=*           # CORS origins (comma-separated)
```

### Rate Limiting

- 100 requests per minute per IP
- Configurable via environment variables

## 📊 Data Models

### User Entity

```typescript
{
  id: string; // UUID
  name: string; // 2-50 characters
  email: string; // Valid email format
  age: number; // 0-150
  role: "admin" | "user" | "moderator";
  createdAt: string; // ISO 8601 timestamp
  updatedAt: string; // ISO 8601 timestamp
}
```

### DTOs

- **CreateUserDto**: Input validation for user creation
- **UpdateUserDto**: Input validation for user updates (omits id)
- **UserResponseDto**: Output format for user data
- **QueryUserDto**: Query parameter validation

## 🧪 Testing

### Run Tests

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov

# Watch mode
npm run test:watch
```

### Test Coverage

- Unit tests for all services
- E2E tests for all endpoints
- Validation tests for all DTOs
- Authentication and authorization tests
- Error handling tests

## 🔒 Security Features

- **Authentication Guards**: Bearer token validation
- **Role-Based Access Control**: Role guards and decorators
- **Input Validation**: class-validator with custom pipes
- **Data Transformation**: class-transformer for sanitization
- **Rate Limiting**: Built-in throttling protection
- **Helmet**: Security headers
- **CORS**: Cross-origin resource sharing

## 📈 Advanced Features

### Validation Pipes

- **Whitelist**: Only allow defined properties
- **Forbid Non-Whitelisted**: Reject unknown properties
- **Transform**: Automatic type conversion
- **Custom Validation**: Business logic validation

### Data Transformation

- **Input Transformation**: Convert and sanitize input data
- **Output Transformation**: Format response data
- **Omit Fields**: Exclude sensitive data from responses
- **Type Conversion**: Automatic type casting

### Guards and Decorators

- **AuthGuard**: Authentication validation
- **RolesGuard**: Role-based access control
- **@Roles()**: Role requirement decorator
- **Custom Pipes**: Advanced validation logic

## 🚨 Error Handling

### Error Types

- **Validation Errors**: 400 Bad Request
- **Unauthorized**: 401 Unauthorized
- **Forbidden**: 403 Forbidden (insufficient role)
- **Not Found**: 404 Not Found
- **Conflict**: 409 Conflict (duplicate email)
- **Rate Limit**: 429 Too Many Requests
- **Server Error**: 500 Internal Server Error

### Error Response Format

```json
{
  "statusCode": 400,
  "message": "Validation failed",
  "error": "Bad Request",
  "errors": ["Detailed error messages"]
}
```

## 🔍 Query Parameters

### Filtering

- `role`: Filter by user role (admin, user, moderator)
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
├── user/
│   ├── dto/              # Data Transfer Objects
│   ├── entities/         # Domain entities
│   ├── guards/           # Authentication & authorization guards
│   ├── decorators/       # Custom decorators
│   ├── pipes/            # Validation pipes
│   ├── user.controller.ts
│   ├── user.service.ts
│   └── user.module.ts
├── app.controller.ts
├── app.service.ts
├── app.module.ts
└── main.ts

test/
└── user.e2e-spec.ts      # E2E tests
```

## 🚀 Deployment

### Production Setup

```bash
# Set environment variables
export NODE_ENV=production
export PORT=3001

# Build the application
npm run build

# Start production server
npm run start:prod
```

### Docker (Optional)

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --production
COPY dist ./dist
EXPOSE 3001
CMD ["node", "dist/main"]
```

## 📚 API Documentation

Visit `http://localhost:3001/api` for interactive Swagger documentation.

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

✅ **NestJS Backend Server**  
✅ **CRUD Operations** (Create, Read, Update, Delete)  
✅ **TypeScript Support** (Full TypeScript implementation)  
✅ **Database Integration** (in-memory storage)  
✅ **README.md** with configuration and instructions  
✅ **Advanced Features**:

- Validation with class-validator
- DTOs with input/output transformation
- Authentication guards
- Role-based access control
- Custom pipes and decorators
- Swagger documentation
- Comprehensive testing
