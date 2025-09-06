import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getAppInfo() {
    return {
      name: 'NestJS CRUD API',
      version: '1.0.0',
      description: 'A comprehensive CRUD API built with NestJS',
      features: [
        'User management with full CRUD operations',
        'Input validation with class-validator',
        'Data transformation with class-transformer',
        'Role-based access control',
        'Authentication guards',
        'Swagger API documentation',
        'Rate limiting',
        'Error handling',
      ],
      endpoints: {
        users: {
          'POST /users': 'Create a new user',
          'GET /users': 'Get all users with filtering and pagination',
          'GET /users/stats': 'Get user statistics',
          'GET /users/:id': 'Get user by ID',
          'PATCH /users/:id': 'Update user by ID',
          'DELETE /users/:id': 'Delete user by ID (Admin only)',
        },
        app: {
          'GET /': 'Get application information',
          'GET /health': 'Health check',
        },
      },
      authentication: {
        type: 'Bearer Token',
        description: 'Include Authorization header with Bearer token',
        example: 'Authorization: Bearer your-token-here',
      },
    };
  }

  getHealth() {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: process.env.NODE_ENV || 'development',
      version: '1.0.0',
    };
  }
}
