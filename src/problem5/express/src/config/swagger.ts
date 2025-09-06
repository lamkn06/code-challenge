import swaggerJsdoc from "swagger-jsdoc";

const swaggerDefinition = {
  openapi: "3.0.0",
  info: {
    title: "ExpressJS CRUD API",
    version: "1.0.0",
    description:
      "A comprehensive CRUD API built with ExpressJS, TypeScript, and PostgreSQL",
    contact: {
      name: "API Support",
      email: "support@example.com",
    },
    license: {
      name: "MIT",
      url: "https://opensource.org/licenses/MIT",
    },
  },
  servers: [
    {
      url: "http://localhost:3000",
      description: "Development server",
    },
    {
      url: "https://api.example.com",
      description: "Production server",
    },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
      },
    },
    schemas: {
      User: {
        type: "object",
        required: ["id", "name", "email", "role", "createdAt", "updatedAt"],
        properties: {
          id: {
            type: "string",
            format: "uuid",
            description: "Unique identifier for the user",
            example: "550e8400-e29b-41d4-a716-446655440000",
          },
          name: {
            type: "string",
            minLength: 2,
            maxLength: 50,
            description: "Full name of the user",
            example: "John Doe",
          },
          email: {
            type: "string",
            format: "email",
            description: "Email address of the user",
            example: "john.doe@example.com",
          },
          age: {
            type: "integer",
            minimum: 0,
            maximum: 150,
            description: "Age of the user",
            example: 30,
          },
          role: {
            type: "string",
            enum: ["admin", "user", "moderator"],
            description: "Role of the user",
            example: "user",
          },
          createdAt: {
            type: "string",
            format: "date-time",
            description: "Date and time when the user was created",
            example: "2024-01-01T00:00:00.000Z",
          },
          updatedAt: {
            type: "string",
            format: "date-time",
            description: "Date and time when the user was last updated",
            example: "2024-01-01T00:00:00.000Z",
          },
        },
      },
      CreateUser: {
        type: "object",
        required: ["name", "email"],
        properties: {
          name: {
            type: "string",
            minLength: 2,
            maxLength: 50,
            description: "Full name of the user",
            example: "John Doe",
          },
          email: {
            type: "string",
            format: "email",
            description: "Email address of the user",
            example: "john.doe@example.com",
          },
          age: {
            type: "integer",
            minimum: 0,
            maximum: 150,
            description: "Age of the user",
            example: 30,
          },
          role: {
            type: "string",
            enum: ["admin", "user", "moderator"],
            default: "user",
            description: "Role of the user",
            example: "user",
          },
        },
      },
      UpdateUser: {
        type: "object",
        properties: {
          name: {
            type: "string",
            minLength: 2,
            maxLength: 50,
            description: "Full name of the user",
            example: "John Doe",
          },
          email: {
            type: "string",
            format: "email",
            description: "Email address of the user",
            example: "john.doe@example.com",
          },
          age: {
            type: "integer",
            minimum: 0,
            maximum: 150,
            description: "Age of the user",
            example: 30,
          },
          role: {
            type: "string",
            enum: ["admin", "user", "moderator"],
            description: "Role of the user",
            example: "user",
          },
        },
      },
      UserListResponse: {
        type: "object",
        properties: {
          success: {
            type: "boolean",
            example: true,
          },
          message: {
            type: "string",
            example: "Users retrieved successfully",
          },
          data: {
            type: "array",
            items: {
              $ref: "#/components/schemas/User",
            },
          },
          pagination: {
            type: "object",
            properties: {
              page: {
                type: "integer",
                example: 1,
              },
              limit: {
                type: "integer",
                example: 10,
              },
              total: {
                type: "integer",
                example: 100,
              },
              totalPages: {
                type: "integer",
                example: 10,
              },
            },
          },
        },
      },
      UserStats: {
        type: "object",
        properties: {
          total: {
            type: "integer",
            example: 100,
          },
          byRole: {
            type: "object",
            additionalProperties: {
              type: "integer",
            },
            example: {
              admin: 5,
              user: 90,
              moderator: 5,
            },
          },
          averageAge: {
            type: "number",
            format: "float",
            example: 32.5,
          },
          ageRange: {
            type: "object",
            properties: {
              min: {
                type: "integer",
                example: 18,
              },
              max: {
                type: "integer",
                example: 65,
              },
            },
          },
        },
      },
      Error: {
        type: "object",
        properties: {
          success: {
            type: "boolean",
            example: false,
          },
          message: {
            type: "string",
            example: "Error message",
          },
          error: {
            type: "string",
            example: "ERROR_CODE",
          },
          errors: {
            type: "array",
            items: {
              type: "string",
            },
            example: ["Validation error 1", "Validation error 2"],
          },
        },
      },
    },
  },
  tags: [
    {
      name: "Users",
      description: "User management operations",
    },
    {
      name: "Health",
      description: "Health check operations",
    },
  ],
};

const options = {
  definition: swaggerDefinition,
  apis: ["./src/routes/*.ts", "./src/controllers/*.ts"], // paths to files containing OpenAPI definitions
};

export const swaggerSpec = swaggerJsdoc(options);
