import { Pool } from "pg";
import {
  User,
  CreateUserData,
  UpdateUserData,
  UserQueryParams,
  UserListResponse,
  UserStats,
  UserRole,
} from "../types/user.types";
import { pool } from "../config/database";

export class UserRepository {
  private pool: Pool;

  constructor() {
    this.pool = pool;
  }

  async create(userData: CreateUserData): Promise<User> {
    const { name, email, age, role = UserRole.USER } = userData;

    const query = `
      INSERT INTO users (name, email, age, role)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `;

    const values = [name, email, age || null, role];
    const result = await this.pool.query(query, values);

    return this.mapRowToUser(result.rows[0]);
  }

  async findAll(filters: UserQueryParams = {}): Promise<UserListResponse> {
    let whereConditions: string[] = [];
    let queryParams: any[] = [];
    let paramIndex = 1;

    // Build WHERE clause based on filters
    if (filters.role) {
      whereConditions.push(`role = $${paramIndex}`);
      queryParams.push(filters.role);
      paramIndex++;
    }

    if (filters.minAge !== undefined) {
      whereConditions.push(`age >= $${paramIndex}`);
      queryParams.push(filters.minAge);
      paramIndex++;
    }

    if (filters.maxAge !== undefined) {
      whereConditions.push(`age <= $${paramIndex}`);
      queryParams.push(filters.maxAge);
      paramIndex++;
    }

    if (filters.search) {
      whereConditions.push(
        `(name ILIKE $${paramIndex} OR email ILIKE $${paramIndex})`
      );
      queryParams.push(`%${filters.search}%`);
      paramIndex++;
    }

    const whereClause =
      whereConditions.length > 0
        ? `WHERE ${whereConditions.join(" AND ")}`
        : "";

    // Get total count
    const countQuery = `SELECT COUNT(*) FROM users ${whereClause}`;
    const countResult = await this.pool.query(countQuery, queryParams);
    const total = parseInt(countResult.rows[0].count);

    // Get paginated results
    const page = filters.page || 1;
    const limit = filters.limit || 10;
    const offset = (page - 1) * limit;

    const dataQuery = `
      SELECT * FROM users 
      ${whereClause}
      ORDER BY created_at DESC
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `;

    queryParams.push(limit, offset);
    const result = await this.pool.query(dataQuery, queryParams);

    return {
      data: result.rows.map((row) => this.mapRowToUser(row)),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findById(id: string): Promise<User | null> {
    const query = "SELECT * FROM users WHERE id = $1";
    const result = await this.pool.query(query, [id]);

    if (result.rows.length === 0) {
      return null;
    }

    return this.mapRowToUser(result.rows[0]);
  }

  async update(id: string, userData: UpdateUserData): Promise<User | null> {
    const allowedFields = ["name", "email", "age", "role"];
    const updates: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    Object.entries(userData).forEach(([key, value]) => {
      if (allowedFields.includes(key) && value !== undefined) {
        updates.push(`${key} = $${paramIndex}`);
        values.push(value);
        paramIndex++;
      }
    });

    if (updates.length === 0) {
      return this.findById(id);
    }

    values.push(id);
    const query = `
      UPDATE users 
      SET ${updates.join(", ")}, updated_at = CURRENT_TIMESTAMP
      WHERE id = $${paramIndex}
      RETURNING *
    `;

    const result = await this.pool.query(query, values);

    if (result.rows.length === 0) {
      return null;
    }

    return this.mapRowToUser(result.rows[0]);
  }

  async delete(id: string): Promise<boolean> {
    const query = "DELETE FROM users WHERE id = $1";
    const result = await this.pool.query(query, [id]);
    return (result.rowCount || 0) > 0;
  }

  async emailExists(email: string, excludeId?: string): Promise<boolean> {
    let query = "SELECT id FROM users WHERE email = $1";
    const params = [email];

    if (excludeId) {
      query += " AND id != $2";
      params.push(excludeId);
    }

    const result = await this.pool.query(query, params);
    return result.rows.length > 0;
  }

  async getStats(): Promise<UserStats> {
    const query = `
      SELECT 
        COUNT(*) as total,
        role,
        AVG(age) as avg_age,
        MIN(age) as min_age,
        MAX(age) as max_age
      FROM users 
      GROUP BY role
    `;

    const result = await this.pool.query(query);

    const stats: UserStats = {
      total: 0,
      byRole: {},
      averageAge: 0,
      ageRange: { min: 0, max: 0 },
    };

    let totalAge = 0;
    let userCount = 0;

    result.rows.forEach((row) => {
      const count = parseInt(row.total);
      const avgAge = parseFloat(row.avg_age) || 0;
      const minAge = parseInt(row.min_age) || 0;
      const maxAge = parseInt(row.max_age) || 0;

      stats.byRole[row.role] = count;
      stats.total += count;
      totalAge += avgAge * count;
      userCount += count;

      if (stats.ageRange.min === 0 || minAge < stats.ageRange.min) {
        stats.ageRange.min = minAge;
      }
      if (maxAge > stats.ageRange.max) {
        stats.ageRange.max = maxAge;
      }
    });

    if (userCount > 0) {
      stats.averageAge = totalAge / userCount;
    }

    return stats;
  }

  private mapRowToUser(row: any): User {
    return {
      id: row.id,
      name: row.name,
      email: row.email,
      age: row.age,
      role: row.role,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }
}
