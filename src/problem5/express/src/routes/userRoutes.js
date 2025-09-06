/**
 * User Routes for ExpressJS CRUD Server
 * 
 * Defines all user-related API endpoints
 */

const express = require('express');
const UserController = require('../controllers/userController');
const {
    validateCreateUser,
    validateUpdateUser,
    validateQueryParams
} = require('../middleware/validation');

const router = express.Router();
const userController = new UserController();

/**
 * @route   POST /api/users
 * @desc    Create a new user
 * @access  Public
 */
router.post('/', validateCreateUser, userController.createUser);

/**
 * @route   GET /api/users
 * @desc    Get all users with optional filtering and pagination
 * @access  Public
 * @query   role, minAge, maxAge, search, page, limit
 */
router.get('/', validateQueryParams, userController.getUsers);

/**
 * @route   GET /api/users/stats
 * @desc    Get user statistics
 * @access  Public
 */
router.get('/stats', userController.getUserStats);

/**
 * @route   GET /api/users/:id
 * @desc    Get user by ID
 * @access  Public
 */
router.get('/:id', userController.getUserById);

/**
 * @route   PUT /api/users/:id
 * @desc    Update user by ID
 * @access  Public
 */
router.put('/:id', validateUpdateUser, userController.updateUser);

/**
 * @route   DELETE /api/users/:id
 * @desc    Delete user by ID
 * @access  Public
 */
router.delete('/:id', userController.deleteUser);

module.exports = router;
