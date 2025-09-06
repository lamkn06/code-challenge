/**
 * User Model for ExpressJS CRUD Server
 * 
 * This represents a simple in-memory data model for users
 * In a real application, this would connect to a database
 */

const { v4: uuidv4 } = require('uuid');

class User {
    constructor(data) {
        this.id = data.id || uuidv4();
        this.name = data.name;
        this.email = data.email;
        this.age = data.age;
        this.role = data.role || 'user';
        this.createdAt = data.createdAt || new Date().toISOString();
        this.updatedAt = data.updatedAt || new Date().toISOString();
    }

    // Convert to JSON (exclude sensitive fields if needed)
    toJSON() {
        return {
            id: this.id,
            name: this.name,
            email: this.email,
            age: this.age,
            role: this.role,
            createdAt: this.createdAt,
            updatedAt: this.updatedAt
        };
    }

    // Update user data
    update(data) {
        const allowedFields = ['name', 'email', 'age', 'role'];

        allowedFields.forEach(field => {
            if (data[field] !== undefined) {
                this[field] = data[field];
            }
        });

        this.updatedAt = new Date().toISOString();
        return this;
    }

    // Validate user data
    static validate(data) {
        const errors = [];

        if (!data.name || typeof data.name !== 'string' || data.name.trim().length === 0) {
            errors.push('Name is required and must be a non-empty string');
        }

        if (!data.email || typeof data.email !== 'string' || !data.email.includes('@')) {
            errors.push('Email is required and must be a valid email address');
        }

        if (data.age !== undefined) {
            if (typeof data.age !== 'number' || data.age < 0 || data.age > 150) {
                errors.push('Age must be a number between 0 and 150');
            }
        }

        if (data.role && !['admin', 'user', 'moderator'].includes(data.role)) {
            errors.push('Role must be one of: admin, user, moderator');
        }

        return {
            isValid: errors.length === 0,
            errors
        };
    }
}

// In-memory storage (replace with database in production)
class UserRepository {
    constructor() {
        this.users = new Map();
        this.initializeSampleData();
    }

    initializeSampleData() {
        const sampleUsers = [
            {
                id: '1',
                name: 'John Doe',
                email: 'john@example.com',
                age: 30,
                role: 'admin',
                createdAt: '2024-01-01T00:00:00.000Z',
                updatedAt: '2024-01-01T00:00:00.000Z'
            },
            {
                id: '2',
                name: 'Jane Smith',
                email: 'jane@example.com',
                age: 25,
                role: 'user',
                createdAt: '2024-01-02T00:00:00.000Z',
                updatedAt: '2024-01-02T00:00:00.000Z'
            },
            {
                id: '3',
                name: 'Bob Johnson',
                email: 'bob@example.com',
                age: 35,
                role: 'moderator',
                createdAt: '2024-01-03T00:00:00.000Z',
                updatedAt: '2024-01-03T00:00:00.000Z'
            }
        ];

        sampleUsers.forEach(userData => {
            const user = new User(userData);
            this.users.set(user.id, user);
        });
    }

    // Create a new user
    create(userData) {
        const validation = User.validate(userData);
        if (!validation.isValid) {
            throw new Error(`Validation failed: ${validation.errors.join(', ')}`);
        }

        const user = new User(userData);
        this.users.set(user.id, user);
        return user;
    }

    // Get all users with optional filtering
    findAll(filters = {}) {
        let users = Array.from(this.users.values());

        // Apply filters
        if (filters.role) {
            users = users.filter(user => user.role === filters.role);
        }

        if (filters.minAge) {
            users = users.filter(user => user.age >= filters.minAge);
        }

        if (filters.maxAge) {
            users = users.filter(user => user.age <= filters.maxAge);
        }

        if (filters.search) {
            const searchTerm = filters.search.toLowerCase();
            users = users.filter(user =>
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
            data: paginatedUsers,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit)
            }
        };
    }

    // Get user by ID
    findById(id) {
        return this.users.get(id) || null;
    }

    // Update user
    update(id, userData) {
        const user = this.users.get(id);
        if (!user) {
            return null;
        }

        // Validate update data
        const validation = User.validate({ ...user, ...userData });
        if (!validation.isValid) {
            throw new Error(`Validation failed: ${validation.errors.join(', ')}`);
        }

        user.update(userData);
        return user;
    }

    // Delete user
    delete(id) {
        return this.users.delete(id);
    }

    // Check if email exists
    emailExists(email, excludeId = null) {
        for (const [id, user] of this.users) {
            if (user.email === email && id !== excludeId) {
                return true;
            }
        }
        return false;
    }
}

module.exports = { User, UserRepository };
