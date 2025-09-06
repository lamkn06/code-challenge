import { Injectable, CanActivate, ExecutionContext, UnauthorizedException, ForbiddenException } from '@nestjs/common';

@Injectable()
export class AuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      throw new UnauthorizedException({
        success: false,
        message: 'Access token required',
        error: 'MISSING_TOKEN'
      });
    }

    // Mock validation - in real app, verify JWT
    const validTokens: { [key: string]: { id: string; role: string } } = {
      'admin-token-123': { id: 'admin-1', role: 'admin' },
      'user-token-456': { id: 'user-1', role: 'user' },
      'moderator-token-789': { id: 'moderator-1', role: 'moderator' }
    };
    
    const user = validTokens[token];
    if (!user) {
      throw new UnauthorizedException({
        success: false,
        message: 'Invalid or expired token',
        error: 'INVALID_TOKEN'
      });
    }

    // Attach user to request
    request.user = user;
    return true;
  }
}

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private roles: string[]) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      throw new UnauthorizedException({
        success: false,
        message: 'Authentication required',
        error: 'UNAUTHENTICATED'
      });
    }

    if (!this.roles.includes(user.role)) {
      throw new ForbiddenException({
        success: false,
        message: 'Insufficient permissions',
        error: 'INSUFFICIENT_PERMISSIONS',
        required: this.roles,
        current: user.role
      });
    }

    return true;
  }
}

// Decorator for roles
export const RequireRoles = (...roles: string[]) => {
  return (target: any, propertyKey: string, descriptor: PropertyDescriptor) => {
    const originalMethod = descriptor.value;
    descriptor.value = function (...args: any[]) {
      const request = args[0]; // First argument should be the request
      const user = request.user;

      if (!user) {
        throw new UnauthorizedException({
          success: false,
          message: 'Authentication required',
          error: 'UNAUTHENTICATED'
        });
      }

      if (!roles.includes(user.role)) {
        throw new ForbiddenException({
          success: false,
          message: 'Insufficient permissions',
          error: 'INSUFFICIENT_PERMISSIONS',
          required: roles,
          current: user.role
        });
      }

      return originalMethod.apply(this, args);
    };
    return descriptor;
  };
};
