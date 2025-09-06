/**
 * User Controller for ExpressJS CRUD Server
 * 
 * Handles all user-related HTTP requests
 */

const { User, UserRepository } = require('../models/User');

class UserController {
    constructor() {
        this.userRepository = new UserRepository();
    }

    // Create a new user
    createUser = async (req, res) => {
        try {
            const { name, email, age, role } = req.body;

            // Check if email already exists
            if (this.userRepository.emailExists(email)) {
                return res.status(409).json({
                    success: false,
                    message: 'Email already exists',
                    error: 'EMAIL_EXISTS'
                });
            }

            const user = this.userRepository.create({
                name,
                email,
                age,
                role
            });

            res.status(201).json({
                success: true,
                message: 'User created successfully',
                data: user.toJSON()
            });
        } catch (error) {
            res.status(400).json({
                success: false,
                message: 'Failed to create user',
                error: error.message
            });
        }
    };

    // Get all users with filtering and pagination
    getUsers = async (req, res) => {
        try {
            const filters = {
                role: req.query.role,
                minAge: req.query.minAge ? parseInt(req.query.minAge) : undefined,
                maxAge: req.query.maxAge ? parseInt(req.query.maxAge) : undefined,
                search: req.query.search,
                page: req.query.page,
                limit: req.query.limit
            };

            const result = this.userRepository.findAll(filters);

            res.status(200).json({
                success: true,
                message: 'Users retrieved successfully',
                data: result.data,
                pagination: result.pagination
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Failed to retrieve users',
                error: error.message
            });
        }
    };

    // Get user by ID
    getUserById = async (req, res) => {
        try {
            const { id } = req.params;
            const user = this.userRepository.findById(id);

            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: 'User not found',
                    error: 'USER_NOT_FOUND'
                });
            }

            res.status(200).json({
                success: true,
                message: 'User retrieved successfully',
                data: user.toJSON()
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Failed to retrieve user',
                error: error.message
            });
        }
    };

    // Update user
    updateUser = async (req, res) => {
        try {
            const { id } = req.params;
            const updateData = req.body;

            // Check if email already exists (excluding current user)
            if (updateData.email && this.userRepository.emailExists(updateData.email, id)) {
                return res.status(409).json({
                    success: false,
                    message: 'Email already exists',
                    error: 'EMAIL_EXISTS'
                });
            }

            const user = this.userRepository.update(id, updateData);

            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: 'User not found',
                    error: 'USER_NOT_FOUND'
                });
            }

            res.status(200).json({
                success: true,
                message: 'User updated successfully',
                data: user.toJSON()
            });
        } catch (error) {
            res.status(400).json({
                success: false,
                message: 'Failed to update user',
                error: error.message
            });
        }
    };

    // Delete user
    deleteUser = async (req, res) => {
        try {
            const { id } = req.params;
            const deleted = this.userRepository.delete(id);

            if (!deleted) {
                return res.status(404).json({
                    success: false,
                    message: 'User not found',
                    error: 'USER_NOT_FOUND'
                });
            }

            res.status(200).json({
                success: true,
                message: 'User deleted successfully'
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Failed to delete user',
                error: error.message
            });
        }
    };

    // Get user statistics
    getUserStats = async (req, res) => {
        try {
            const allUsers = this.userRepository.findAll();
            const users = allUsers.data;

            const stats = {
                total: users.length,
                byRole: {},
                averageAge: 0,
                ageRange: {
                    min: Math.min(...users.map(u => u.age)),
                    max: Math.max(...users.map(u => u.age))
                }
            };

            // Count by role
            users.forEach(user => {
                stats.byRole[user.role] = (stats.byRole[user.role] || 0) + 1;
            });

            // Calculate average age
            if (users.length > 0) {
                stats.averageAge = users.reduce((sum, user) => sum + user.age, 0) / users.length;
            }

            res.status(200).json({
                success: true,
                message: 'User statistics retrieved successfully',
                data: stats
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Failed to retrieve user statistics',
                error: error.message
            });
        }
    };
}

module.exports = UserController;
