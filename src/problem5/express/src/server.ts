import express, { Application } from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import compression from "compression";
import rateLimit from "express-rate-limit";
import dotenv from "dotenv";
import swaggerUi from "swagger-ui-express";
import userRoutes from "./routes/userRoutes";
import { errorHandler, notFoundHandler } from "./middleware/validation";
import { testConnection } from "./config/database";
import { swaggerSpec } from "./config/swagger";

// Load environment variables
dotenv.config();

// Create Express app
const app: Application = express();
const PORT = process.env.PORT || 3000;

// Security middleware
app.use(helmet());

// CORS configuration
app.use(
  cors({
    origin: process.env.ALLOWED_ORIGINS?.split(",") || "*",
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: {
    success: false,
    message: "Too many requests from this IP, please try again later.",
    error: "RATE_LIMIT_EXCEEDED",
  },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(limiter);

// Body parsing middleware
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Compression middleware
app.use(compression());

// Logging middleware
app.use(morgan("combined"));

// Health check endpoint
app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Server is running",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || "development",
  });
});

// Swagger API documentation
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// API documentation endpoint
app.get("/api", (req, res) => {
  res.status(200).json({
    success: true,
    message: "CRUD API Server",
    version: "1.0.0",
    documentation: {
      swagger: "http://localhost:3000/api-docs",
      endpoints: {
        users: {
          "POST /api/users": "Create a new user",
          "GET /api/users": "Get all users (with filtering and pagination)",
          "GET /api/users/stats": "Get user statistics",
          "GET /api/users/:id": "Get user by ID",
          "PUT /api/users/:id": "Update user by ID",
          "DELETE /api/users/:id": "Delete user by ID",
        },
        health: {
          "GET /health": "Health check endpoint",
        },
      },
      queryParameters: {
        role: "Filter by user role (admin, user, moderator)",
        minAge: "Minimum age filter",
        maxAge: "Maximum age filter",
        search: "Search in name and email",
        page: "Page number for pagination",
        limit: "Number of items per page (max 100)",
      },
      examples: {
        "Get all users": "GET /api/users",
        "Get admin users": "GET /api/users?role=admin",
        "Search users": "GET /api/users?search=john",
        "Paginated results": "GET /api/users?page=1&limit=5",
        "Age range filter": "GET /api/users?minAge=18&maxAge=65",
      },
    },
  });
});

// API routes
app.use("/api/users", userRoutes);

// 404 handler for undefined routes
app.use(notFoundHandler);

// Global error handler
app.use(errorHandler);

// Graceful shutdown handling
process.on("SIGTERM", () => {
  console.log("SIGTERM received, shutting down gracefully");
  process.exit(0);
});

process.on("SIGINT", () => {
  console.log("SIGINT received, shutting down gracefully");
  process.exit(0);
});

// Start server
app.listen(PORT, async () => {
  // Test database connection
  await testConnection();

  console.log(`
🚀 ExpressJS CRUD Server is running!
📡 Server: http://localhost:${PORT}
📚 API Docs: http://localhost:${PORT}/api
🏥 Health Check: http://localhost:${PORT}/health
🌍 Environment: ${process.env.NODE_ENV || "development"}
⏰ Started at: ${new Date().toISOString()}
  `);
});

export default app;
