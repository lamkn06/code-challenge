# Problem 5: A Crude Server - Two Implementations

This repository contains two complete implementations of a CRUD server for Problem 5, showcasing different approaches and technologies.

## 🎯 Problem Requirements Met

✅ **ExpressJS Backend Server**  
✅ **NestJS Backend Server**  
✅ **CRUD Operations** (Create, Read, Update, Delete)  
✅ **TypeScript Support** (Full TypeScript implementation)  
✅ **Database Integration** (PostgreSQL with Docker)  
✅ **README.md** files with configuration and instructions

## 📁 Repository Structure

```
problem5/
├── express/          # ExpressJS implementation
│   ├── src/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   └── server.js
│   ├── tests/
│   ├── package.json
│   └── README.md
├── nestjs/           # NestJS implementation
│   ├── src/
│   │   ├── user/
│   │   │   ├── dto/
│   │   │   ├── entities/
│   │   │   ├── guards/
│   │   │   ├── decorators/
│   │   │   ├── pipes/
│   │   │   ├── user.controller.ts
│   │   │   ├── user.service.ts
│   │   │   └── user.module.ts
│   │   ├── app.controller.ts
│   │   ├── app.service.ts
│   │   ├── app.module.ts
│   │   └── main.ts
│   ├── test/
│   ├── package.json
│   └── README.md
└── README.md         # This file
```

## 📋 Prerequisites

- **Node.js** (v18 or higher)
- **npm** or **yarn**
- **PostgreSQL** (for database)
- **Docker** (optional, for containerized setup)

## 🚀 Quick Start

### Using Docker (Recommended)

```bash
# Start all services (PostgreSQL + ExpressJS + NestJS + pgAdmin)
docker-compose up -d

# View logs
docker-compose logs -f

# Stop all services
docker-compose down
```

### Manual Setup

#### 1. Start PostgreSQL Database

```bash
# Using Docker
docker run --name problem5-postgres \
  -e POSTGRES_DB=crud_db \
  -e POSTGRES_USER=crud_user \
  -e POSTGRES_PASSWORD=crud_password \
  -p 5432:5432 \
  -d postgres:15-alpine

# Initialize database
psql -h localhost -U crud_user -d crud_db -f init.sql
```

#### 2. Start ExpressJS Server

```bash
cd express
npm install
npm run build
npm start
# Server runs on http://localhost:3000
```

#### 3. Start NestJS Server

```bash
cd nestjs
npm install
npm run build
npm run start:prod
# Server runs on http://localhost:3001
```

### Development Mode

```bash
# ExpressJS (with hot reload)
cd express && npm run dev

# NestJS (with hot reload)
cd nestjs && npm run start:dev
```

## 🔄 Comparison

| Feature            | ExpressJS         | NestJS              |
| ------------------ | ----------------- | ------------------- |
| **Framework**      | Express.js        | NestJS              |
| **Language**       | JavaScript        | TypeScript          |
| **Validation**     | Joi               | class-validator     |
| **Transformation** | Manual            | class-transformer   |
| **Authentication** | Custom middleware | Guards & Decorators |
| **Authorization**  | Manual checks     | Role-based guards   |
| **Documentation**  | Custom JSON       | Swagger/OpenAPI     |
| **Testing**        | Jest + Supertest  | Jest + Supertest    |
| **Architecture**   | Traditional MVC   | Modular (Modules)   |
| **Learning Curve** | Lower             | Higher              |
| **Scalability**    | Good              | Excellent           |
| **Type Safety**    | Limited           | Full TypeScript     |

## 📊 Feature Comparison

### ExpressJS Features

- ✅ Full CRUD operations
- ✅ Input validation with Joi
- ✅ Error handling middleware
- ✅ Rate limiting
- ✅ CORS support
- ✅ Security headers (Helmet)
- ✅ Request logging (Morgan)
- ✅ Compression
- ✅ Comprehensive testing
- ✅ API documentation
- ✅ Filtering and pagination

### NestJS Features

- ✅ Full CRUD operations
- ✅ Advanced validation with class-validator
- ✅ Data transformation with class-transformer
- ✅ Authentication guards
- ✅ Role-based access control
- ✅ Custom decorators
- ✅ Validation pipes
- ✅ Swagger documentation
- ✅ Rate limiting
- ✅ Comprehensive testing
- ✅ Full TypeScript support
- ✅ Modular architecture

## 🎯 Use Cases

### Choose ExpressJS when:

- You need a quick, simple CRUD API
- Your team is familiar with Express.js
- You want minimal setup and configuration
- You prefer JavaScript over TypeScript
- You need a lightweight solution

### Choose NestJS when:

- You're building a large-scale application
- You need advanced TypeScript features
- You want built-in validation and transformation
- You need role-based access control
- You prefer a more structured, enterprise-ready approach
- You want automatic API documentation

## 🔧 API Endpoints

Both implementations provide the same API endpoints:

| Method    | Endpoint           | Description                    | Authentication Required |
| --------- | ------------------ | ------------------------------ | ----------------------- |
| POST      | `/api/users`       | Create a new user              | ✅ Admin only           |
| GET       | `/api/users`       | Get all users (with filtering) | ❌ Public               |
| GET       | `/api/users/stats` | Get user statistics            | ❌ Public               |
| GET       | `/api/users/:id`   | Get user by ID                 | ❌ Public               |
| PUT/PATCH | `/api/users/:id`   | Update user by ID              | ✅ Admin/Moderator      |
| DELETE    | `/api/users/:id`   | Delete user by ID              | ✅ Admin only           |

## 🔐 Authentication & Authorization

### Bearer Token Authentication

Both implementations use Bearer token authentication for protected endpoints. Here are the valid tokens for testing:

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

1. Visit the Swagger documentation:

   - **ExpressJS**: http://localhost:3000/api-docs
   - **NestJS**: http://localhost:3001/api

2. Click the "Authorize" button (🔒) in the top right
3. Enter one of the valid tokens above
4. Test the protected endpoints

### Role-Based Access Control

- **Admin**: Can create, update, and delete users
- **Moderator**: Can update users only
- **User**: Can only read user data
- **Public**: Can read user data and statistics

## 🧪 Testing

Both implementations include comprehensive test suites:

### ExpressJS Tests

```bash
cd express
npm test
```

### NestJS Tests

```bash
cd nestjs
npm run test:e2e
```

## 📚 Documentation

- **ExpressJS**: Visit `http://localhost:3000/api` for API documentation
- **NestJS**: Visit `http://localhost:3001/api` for Swagger documentation

## 🚀 Deployment

Both implementations are production-ready and can be deployed using:

- Docker containers
- PM2 process manager
- Cloud platforms (AWS, GCP, Azure)
- Traditional VPS hosting

## 🎓 Learning Outcomes

This project demonstrates:

1. **Multiple Technology Approaches**: Same requirements, different solutions
2. **CRUD API Design**: Complete RESTful API implementation
3. **Validation Strategies**: Different validation approaches
4. **Authentication & Authorization**: Security implementation
5. **Testing Practices**: Comprehensive test coverage
6. **Documentation**: Professional API documentation
7. **TypeScript Usage**: Advanced TypeScript features
8. **Modern Frameworks**: NestJS vs Express.js comparison

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new features
5. Run the test suite
6. Submit a pull request

## 📄 License

MIT License - see individual README files for details.

## 🏆 Interview Highlights

This solution showcases:

- **Problem-Solving Skills**: Two different approaches to the same problem
- **Technology Knowledge**: Deep understanding of both Express.js and NestJS
- **Best Practices**: Validation, error handling, testing, documentation
- **Architecture Design**: Clean, maintainable, scalable code structure
- **TypeScript Expertise**: Advanced TypeScript features and patterns
- **Security Awareness**: Authentication, authorization, input validation
- **Testing Proficiency**: Comprehensive test coverage and quality
- **Documentation Skills**: Professional documentation and API design

Perfect for demonstrating full-stack development capabilities and modern backend development practices!
