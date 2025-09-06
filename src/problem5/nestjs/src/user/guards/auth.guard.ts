import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { Observable } from 'rxjs';

@Injectable()
export class AuthGuard implements CanActivate {
  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const request = context.switchToHttp().getRequest();
    
    // Simple auth check - in real app, validate JWT token
    const authHeader = request.headers.authorization;
    
    if (!authHeader) {
      throw new UnauthorizedException('Authorization header is required');
    }

    // For demo purposes, accept any Bearer token
    if (!authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException('Invalid authorization format. Use Bearer token');
    }

    const token = authHeader.substring(7);
    
    // Simple token validation (in real app, verify JWT)
    if (!token || token.length < 10) {
      throw new UnauthorizedException('Invalid token');
    }

    // Add user info to request (in real app, decode from JWT)
    request.user = {
      id: 'demo-user-id',
      role: 'admin', // For demo, always admin
      email: 'demo@example.com'
    };

    return true;
  }
}
