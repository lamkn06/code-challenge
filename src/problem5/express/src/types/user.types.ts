export interface User {
  id: string;
  name: string;
  email: string;
  age: number;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
}

export enum UserRole {
  ADMIN = "admin",
  USER = "user",
  MODERATOR = "moderator",
}

export interface CreateUserData {
  name: string;
  email: string;
  age?: number;
  role?: UserRole;
}

export interface UpdateUserData {
  name?: string;
  email?: string;
  age?: number;
  role?: UserRole;
}

export interface UserQueryParams {
  role?: UserRole;
  minAge?: number;
  maxAge?: number;
  search?: string;
  page?: number;
  limit?: number;
}

export interface UserListResponse {
  data: User[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface UserStats {
  total: number;
  byRole: Record<string, number>;
  averageAge: number;
  ageRange: {
    min: number;
    max: number;
  };
}

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
  errors?: string[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
