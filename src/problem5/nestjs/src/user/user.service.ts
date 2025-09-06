import {
  Injectable,
  ConflictException,
  NotFoundException,
} from "@nestjs/common";
import { User } from "./entities/user.entity";
import { CreateUserDto, UserRole } from "./dto/create-user.dto";
import { UpdateUserDto } from "./dto/update-user.dto";
import { QueryUserDto } from "./dto/query-user.dto";
import {
  UserResponseDto,
  UserListResponseDto,
  UserStatsResponseDto,
} from "./dto/user-response.dto";
import { v4 as uuidv4 } from "uuid";

@Injectable()
export class UserService {
  private users: Map<string, User> = new Map();

  constructor() {
    this.initializeSampleData();
  }

  private initializeSampleData(): void {
    const sampleUsers = [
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
      const user = new User(userData);
      this.users.set(user.id, user);
    });
  }

  async create(createUserDto: CreateUserDto): Promise<UserResponseDto> {
    // Check if email already exists
    if (this.emailExists(createUserDto.email)) {
      throw new ConflictException("Email already exists");
    }

    const user = new User({
      id: uuidv4(),
      ...createUserDto,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    this.users.set(user.id, user);
    return user.toResponseDto();
  }

  async findAll(queryDto: QueryUserDto): Promise<UserListResponseDto> {
    let users = Array.from(this.users.values());

    // Apply filters
    if (queryDto.role) {
      users = users.filter((user) => user.role === queryDto.role);
    }

    if (queryDto.minAge !== undefined) {
      users = users.filter((user) => user.age >= queryDto.minAge!);
    }

    if (queryDto.maxAge !== undefined) {
      users = users.filter((user) => user.age <= queryDto.maxAge!);
    }

    if (queryDto.search) {
      const searchTerm = queryDto.search.toLowerCase();
      users = users.filter(
        (user) =>
          user.name.toLowerCase().includes(searchTerm) ||
          user.email.toLowerCase().includes(searchTerm)
      );
    }

    // Apply pagination
    const page = queryDto.page || 1;
    const limit = queryDto.limit || 10;
    const offset = (page - 1) * limit;

    const total = users.length;
    const paginatedUsers = users.slice(offset, offset + limit);

    return {
      data: paginatedUsers.map((user) => user.toResponseDto()),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string): Promise<UserResponseDto> {
    const user = this.users.get(id);
    if (!user) {
      throw new NotFoundException("User not found");
    }
    return user.toResponseDto();
  }

  async update(
    id: string,
    updateUserDto: UpdateUserDto
  ): Promise<UserResponseDto> {
    const user = this.users.get(id);
    if (!user) {
      throw new NotFoundException("User not found");
    }

    // Check if email already exists (excluding current user)
    if (updateUserDto.email && this.emailExists(updateUserDto.email, id)) {
      throw new ConflictException("Email already exists");
    }

    user.update(updateUserDto);
    return user.toResponseDto();
  }

  async remove(id: string): Promise<void> {
    const user = this.users.get(id);
    if (!user) {
      throw new NotFoundException("User not found");
    }
    this.users.delete(id);
  }

  async getStats(): Promise<UserStatsResponseDto> {
    const users = Array.from(this.users.values());

    const stats = {
      total: users.length,
      byRole: {} as Record<string, number>,
      averageAge: 0,
      ageRange: {
        min: 0,
        max: 0,
      },
    };

    if (users.length === 0) {
      return stats;
    }

    // Count by role
    users.forEach((user) => {
      stats.byRole[user.role] = (stats.byRole[user.role] || 0) + 1;
    });

    // Calculate average age
    stats.averageAge =
      users.reduce((sum, user) => sum + user.age, 0) / users.length;

    // Calculate age range
    const ages = users.map((user) => user.age);
    stats.ageRange.min = Math.min(...ages);
    stats.ageRange.max = Math.max(...ages);

    return stats;
  }

  private emailExists(email: string, excludeId?: string): boolean {
    for (const [id, user] of this.users) {
      if (user.email === email && id !== excludeId) {
        return true;
      }
    }
    return false;
  }
}
