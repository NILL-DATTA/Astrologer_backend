
const Joi = require("joi");

class AstrologerCategoryValidation {
    // Add category validation
    static createCategorySchema = Joi.object({
        name: Joi.string().trim().min(2).max(100).required()
            .messages({
                "string.empty": "Category name is required",
                "string.min": "Category name must be at least 2 characters",
                "any.required": "Category name is required",
            }),

        slug: Joi.string().trim().lowercase()
            .pattern(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
            .required()
            .messages({
                "string.pattern.base": "Slug can contain only lowercase letters, numbers and hyphens",
                "any.required": "Slug is required",
            }),

        description: Joi.string().trim().allow("").max(500).optional(),

        isActive: Joi.boolean().optional(),
    });

    // Update category validation
    static updateCategorySchema = Joi.object({
        name: Joi.string().trim().min(2).max(100),

        slug: Joi.string().trim().lowercase()
            .pattern(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),

        description: Joi.string().trim().allow("").max(500),

        isActive: Joi.boolean(),
    }).min(1).messages({
        "object.min": "At least one field is required to update category",
    });
}

module.exports = AstrologerCategoryValidation;
