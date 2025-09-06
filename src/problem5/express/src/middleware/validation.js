/**
 * Validation Middleware for ExpressJS CRUD Server
 * 
 * Provides request validation using Joi
 */

const Joi = require('joi');

// Validation schemas
const schemas = {
    createUser: Joi.object({
        name: Joi.string().min(2).max(50).required().messages({
            'string.min': 'Name must be at least 2 characters long',
            'string.max': 'Name must not exceed 50 characters',
            'any.required': 'Name is required'
        }),
        email: Joi.string().email().required().messages({
            'string.email': 'Please provide a valid email address',
            'any.required': 'Email is required'
        }),
        age: Joi.number().integer().min(0).max(150).optional().messages({
            'number.min': 'Age must be at least 0',
            'number.max': 'Age must not exceed 150',
            'number.integer': 'Age must be an integer'
        }),
        role: Joi.string().valid('admin', 'user', 'moderator').optional().default('user').messages({
            'any.only': 'Role must be one of: admin, user, moderator'
        })
    }),

    updateUser: Joi.object({
        name: Joi.string().min(2).max(50).optional().messages({
            'string.min': 'Name must be at least 2 characters long',
            'string.max': 'Name must not exceed 50 characters'
        }),
        email: Joi.string().email().optional().messages({
            'string.email': 'Please provide a valid email address'
        }),
        age: Joi.number().integer().min(0).max(150).optional().messages({
            'number.min': 'Age must be at least 0',
            'number.max': 'Age must not exceed 150',
            'number.integer': 'Age must be an integer'
        }),
        role: Joi.string().valid('admin', 'user', 'moderator').optional().messages({
            'any.only': 'Role must be one of: admin, user, moderator'
        })
    }).min(1).messages({
        'object.min': 'At least one field must be provided for update'
    }),

    queryParams: Joi.object({
        role: Joi.string().valid('admin', 'user', 'moderator').optional(),
        minAge: Joi.number().integer().min(0).optional(),
        maxAge: Joi.number().integer().min(0).optional(),
        search: Joi.string().min(1).max(100).optional(),
        page: Joi.number().integer().min(1).optional(),
        limit: Joi.number().integer().min(1).max(100).optional()
    })
};

// Validation middleware factory
const validate = (schema, property = 'body') => {
    return (req, res, next) => {
        const { error, value } = schema.validate(req[property], {
            abortEarly: false,
            stripUnknown: true
        });

        if (error) {
            const errorMessages = error.details.map(detail => detail.message);
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: errorMessages
            });
        }

        // Replace the request property with the validated and sanitized value
        req[property] = value;
        next();
    };
};

// Specific validation middlewares
const validateCreateUser = validate(schemas.createUser, 'body');
const validateUpdateUser = validate(schemas.updateUser, 'body');
const validateQueryParams = validate(schemas.queryParams, 'query');

// Error handling middleware
const errorHandler = (err, req, res, next) => {
    console.error('Error:', err);

    // Joi validation errors
    if (err.isJoi) {
        return res.status(400).json({
            success: false,
            message: 'Validation error',
            errors: err.details.map(detail => detail.message)
        });
    }

    // Default error
    res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: process.env.NODE_ENV === 'production' ? 'Something went wrong' : err.message
    });
};

// 404 handler
const notFoundHandler = (req, res) => {
    res.status(404).json({
        success: false,
        message: 'Route not found',
        error: 'NOT_FOUND'
    });
};

module.exports = {
    validateCreateUser,
    validateUpdateUser,
    validateQueryParams,
    errorHandler,
    notFoundHandler
};
