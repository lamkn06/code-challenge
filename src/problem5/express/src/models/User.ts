import { v4 as uuidv4 } from "uuid";
import {
  User,
  CreateUserData,
  UpdateUserData,
  UserRole,
} from "../types/user.types";

export class UserModel implements User {
  public id: string;
  public name: string;
  public email: string;
  public age: number;
  public role: UserRole;
  public createdAt: string;
  public updatedAt: string;

  constructor(data: Partial<User>) {
    this.id = data.id || uuidv4();
    this.name = data.name || "";
    this.email = data.email || "";
    this.age = data.age || 0;
    this.role = data.role || UserRole.USER;
    this.createdAt = data.createdAt || new Date().toISOString();
    this.updatedAt = data.updatedAt || new Date().toISOString();
  }

  public toJSON(): User {
    return {
      id: this.id,
      name: this.name,
      email: this.email,
      age: this.age,
      role: this.role,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }

  public update(data: UpdateUserData): void {
    const allowedFields: (keyof UpdateUserData)[] = [
      "name",
      "email",
      "age",
      "role",
    ];

    allowedFields.forEach((field) => {
      if (data[field] !== undefined) {
        (this as any)[field] = data[field];
      }
    });

    this.updatedAt = new Date().toISOString();
  }

  public static validate(data: CreateUserData): {
    isValid: boolean;
    errors: string[];
  } {
    const errors: string[] = [];

    if (
      !data.name ||
      typeof data.name !== "string" ||
      data.name.trim().length === 0
    ) {
      errors.push("Name is required and must be a non-empty string");
    }

    if (
      !data.email ||
      typeof data.email !== "string" ||
      !data.email.includes("@")
    ) {
      errors.push("Email is required and must be a valid email address");
    }

    if (data.age !== undefined) {
      if (typeof data.age !== "number" || data.age < 0 || data.age > 150) {
        errors.push("Age must be a number between 0 and 150");
      }
    }

    if (data.role && !Object.values(UserRole).includes(data.role)) {
      errors.push("Role must be one of: admin, user, moderator");
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }
}

export class UserRepository {
  private users: Map<string, UserModel> = new Map();

  constructor() {
    this.initializeSampleData();
  }

  private initializeSampleData(): void {
    const sampleUsers: Partial<User>[] = [
      {
        id: "1",
        name: "John Doe",
        email: "john@example.com",
        age: 30,
        role: UserRole.ADMIN,
        createdAt: "2024-01-01T00:00:00.000Z",
        updatedAt: "2024-01-01T00:00:00.000Z",
      },
      {
        id: "2",
        name: "Jane Smith",
        email: "jane@example.com",
        age: 25,
        role: UserRole.USER,
        createdAt: "2024-01-02T00:00:00.000Z",
        updatedAt: "2024-01-02T00:00:00.000Z",
      },
      {
        id: "3",
        name: "Bob Johnson",
        email: "bob@example.com",
        age: 35,
        role: UserRole.MODERATOR,
        createdAt: "2024-01-03T00:00:00.000Z",
        updatedAt: "2024-01-03T00:00:00.000Z",
      },
    ];

    sampleUsers.forEach((userData) => {
      const user = new UserModel(userData);
      this.users.set(user.id, user);
    });
  }

  public create(userData: CreateUserData): UserModel {
    const validation = UserModel.validate(userData);
    if (!validation.isValid) {
      throw new Error(`Validation failed: ${validation.errors.join(", ")}`);
    }

    const user = new UserModel(userData);
    this.users.set(user.id, user);
    return user;
  }

  public findAll(filters: any = {}): { data: User[]; pagination: any } {
    let users = Array.from(this.users.values());

    // Apply filters
    if (filters.role) {
      users = users.filter((user) => user.role === filters.role);
    }

    if (filters.minAge) {
      users = users.filter((user) => user.age >= filters.minAge);
    }

    if (filters.maxAge) {
      users = users.filter((user) => user.age <= filters.maxAge);
    }

    if (filters.search) {
      const searchTerm = filters.search.toLowerCase();
      users = users.filter(
        (user) =>
          user.name.toLowerCase().includes(searchTerm) ||
          user.email.toLowerCase().includes(searchTerm)
      );
    }

    // Apply pagination
    const page = parseInt(filters.page) || 1;
    const limit = parseInt(filters.limit) || 10;
    const offset = (page - 1) * limit;

    const total = users.length;
    const paginatedUsers = users.slice(offset, offset + limit);

    return {
      data: paginatedUsers.map((user) => user.toJSON()),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  public findById(id: string): UserModel | null {
    return this.users.get(id) || null;
  }

  public update(id: string, userData: UpdateUserData): UserModel | null {
    const user = this.users.get(id);
    if (!user) {
      return null;
    }

    // Validate update data
    const validation = UserModel.validate({ ...user, ...userData });
    if (!validation.isValid) {
      throw new Error(`Validation failed: ${validation.errors.join(", ")}`);
    }

    user.update(userData);
    return user;
  }

  public delete(id: string): boolean {
    return this.users.delete(id);
  }

  public emailExists(email: string, excludeId?: string): boolean {
    for (const [id, user] of this.users) {
      if (user.email === email && id !== excludeId) {
        return true;
      }
    }
    return false;
  }
}
