/**
 * Test Suite for ExpressJS CRUD Server
 * 
 * Comprehensive tests for all user endpoints
 */

const request = require('supertest');
const app = require('../src/server');

describe('User API Tests', () => {
    let createdUserId;

    describe('POST /api/users', () => {
        it('should create a new user with valid data', async () => {
            const userData = {
                name: 'Test User',
                email: 'test@example.com',
                age: 25,
                role: 'user'
            };

            const response = await request(app)
                .post('/api/users')
                .send(userData)
                .expect(201);

            expect(response.body.success).toBe(true);
            expect(response.body.data).toHaveProperty('id');
            expect(response.body.data.name).toBe(userData.name);
            expect(response.body.data.email).toBe(userData.email);
            expect(response.body.data.age).toBe(userData.age);
            expect(response.body.data.role).toBe(userData.role);

            createdUserId = response.body.data.id;
        });

        it('should fail to create user with invalid email', async () => {
            const userData = {
                name: 'Test User',
                email: 'invalid-email',
                age: 25
            };

            const response = await request(app)
                .post('/api/users')
                .send(userData)
                .expect(400);

            expect(response.body.success).toBe(false);
            expect(response.body.errors).toBeDefined();
        });

        it('should fail to create user with missing name', async () => {
            const userData = {
                email: 'test2@example.com',
                age: 25
            };

            const response = await request(app)
                .post('/api/users')
                .send(userData)
                .expect(400);

            expect(response.body.success).toBe(false);
        });

        it('should fail to create user with duplicate email', async () => {
            const userData = {
                name: 'Another User',
                email: 'test@example.com', // Same email as first test
                age: 30
            };

            const response = await request(app)
                .post('/api/users')
                .send(userData)
                .expect(409);

            expect(response.body.success).toBe(false);
            expect(response.body.error).toBe('EMAIL_EXISTS');
        });
    });

    describe('GET /api/users', () => {
        it('should get all users', async () => {
            const response = await request(app)
                .get('/api/users')
                .expect(200);

            expect(response.body.success).toBe(true);
            expect(Array.isArray(response.body.data)).toBe(true);
            expect(response.body.pagination).toBeDefined();
        });

        it('should filter users by role', async () => {
            const response = await request(app)
                .get('/api/users?role=admin')
                .expect(200);

            expect(response.body.success).toBe(true);
            response.body.data.forEach(user => {
                expect(user.role).toBe('admin');
            });
        });

        it('should filter users by age range', async () => {
            const response = await request(app)
                .get('/api/users?minAge=20&maxAge=40')
                .expect(200);

            expect(response.body.success).toBe(true);
            response.body.data.forEach(user => {
                expect(user.age).toBeGreaterThanOrEqual(20);
                expect(user.age).toBeLessThanOrEqual(40);
            });
        });

        it('should search users by name or email', async () => {
            const response = await request(app)
                .get('/api/users?search=john')
                .expect(200);

            expect(response.body.success).toBe(true);
            // Should find users with 'john' in name or email
        });

        it('should handle pagination', async () => {
            const response = await request(app)
                .get('/api/users?page=1&limit=2')
                .expect(200);

            expect(response.body.success).toBe(true);
            expect(response.body.data.length).toBeLessThanOrEqual(2);
            expect(response.body.pagination.page).toBe(1);
            expect(response.body.pagination.limit).toBe(2);
        });
    });

    describe('GET /api/users/:id', () => {
        it('should get user by valid ID', async () => {
            const response = await request(app)
                .get(`/api/users/${createdUserId}`)
                .expect(200);

            expect(response.body.success).toBe(true);
            expect(response.body.data.id).toBe(createdUserId);
        });

        it('should return 404 for non-existent user', async () => {
            const response = await request(app)
                .get('/api/users/non-existent-id')
                .expect(404);

            expect(response.body.success).toBe(false);
            expect(response.body.error).toBe('USER_NOT_FOUND');
        });
    });

    describe('PUT /api/users/:id', () => {
        it('should update user with valid data', async () => {
            const updateData = {
                name: 'Updated Test User',
                age: 30
            };

            const response = await request(app)
                .put(`/api/users/${createdUserId}`)
                .send(updateData)
                .expect(200);

            expect(response.body.success).toBe(true);
            expect(response.body.data.name).toBe(updateData.name);
            expect(response.body.data.age).toBe(updateData.age);
        });

        it('should fail to update with invalid data', async () => {
            const updateData = {
                age: -5 // Invalid age
            };

            const response = await request(app)
                .put(`/api/users/${createdUserId}`)
                .send(updateData)
                .expect(400);

            expect(response.body.success).toBe(false);
        });

        it('should return 404 for non-existent user', async () => {
            const updateData = { name: 'Updated Name' };

            const response = await request(app)
                .put('/api/users/non-existent-id')
                .send(updateData)
                .expect(404);

            expect(response.body.success).toBe(false);
            expect(response.body.error).toBe('USER_NOT_FOUND');
        });
    });

    describe('DELETE /api/users/:id', () => {
        it('should delete user with valid ID', async () => {
            const response = await request(app)
                .delete(`/api/users/${createdUserId}`)
                .expect(200);

            expect(response.body.success).toBe(true);
        });

        it('should return 404 for non-existent user', async () => {
            const response = await request(app)
                .delete('/api/users/non-existent-id')
                .expect(404);

            expect(response.body.success).toBe(false);
            expect(response.body.error).toBe('USER_NOT_FOUND');
        });
    });

    describe('GET /api/users/stats', () => {
        it('should get user statistics', async () => {
            const response = await request(app)
                .get('/api/users/stats')
                .expect(200);

            expect(response.body.success).toBe(true);
            expect(response.body.data).toHaveProperty('total');
            expect(response.body.data).toHaveProperty('byRole');
            expect(response.body.data).toHaveProperty('averageAge');
            expect(response.body.data).toHaveProperty('ageRange');
        });
    });

    describe('Health Check', () => {
        it('should return health status', async () => {
            const response = await request(app)
                .get('/health')
                .expect(200);

            expect(response.body.success).toBe(true);
            expect(response.body.message).toBe('Server is running');
        });
    });

    describe('API Documentation', () => {
        it('should return API documentation', async () => {
            const response = await request(app)
                .get('/api')
                .expect(200);

            expect(response.body.success).toBe(true);
            expect(response.body.endpoints).toBeDefined();
        });
    });
});
