import { Request, Response, NextFunction } from "express";

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    role: string;
  };
}

// Simple token validation (in real app, use JWT)
const validateToken = (token: string): { id: string; role: string } | null => {
  // Mock validation - in real app, verify JWT
  const validTokens: { [key: string]: { id: string; role: string } } = {
    "admin-token-123": { id: "admin-1", role: "admin" },
    "user-token-456": { id: "user-1", role: "user" },
    "moderator-token-789": { id: "moderator-1", role: "moderator" },
  };

  return validTokens[token] || null;
};

export const authenticateToken = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1]; // Bearer TOKEN

  if (!token) {
    res.status(401).json({
      success: false,
      message: "Access token required",
      error: "MISSING_TOKEN",
    });
    return;
  }

  const user = validateToken(token);
  if (!user) {
    res.status(403).json({
      success: false,
      message: "Invalid or expired token",
      error: "INVALID_TOKEN",
    });
    return;
  }

  req.user = user;
  next();
};

export const requireRole = (roles: string[]) => {
  return (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Authentication required",
        error: "UNAUTHENTICATED",
      });
      return;
    }

    if (!roles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        message: "Insufficient permissions",
        error: "INSUFFICIENT_PERMISSIONS",
        required: roles,
        current: req.user.role,
      });
      return;
    }

    next();
  };
};
