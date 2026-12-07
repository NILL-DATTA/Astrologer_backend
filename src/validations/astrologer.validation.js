
const Joi = require("joi");

class AstrologerValidation {

    static createAstrologerSchema = Joi.object({
        category: Joi.string().hex().length(24).required(),
        name: Joi.string().trim().required(),
        email: Joi.string().email().required(),
        phone: Joi.string().required(),
        experience: Joi.number().min(0).required(),
        specialization: Joi.array()
            .items(Joi.string())
            .min(1)
            .required(),
        languages: Joi.array()
            .items(Joi.string())
            .default([]),
        profileImage: Joi.string().allow("", null),
        bio: Joi.string().allow(""),
        pricePerMinute: Joi.number().min(0).required(),
        isActive: Joi.boolean(),
    });

    static updateAstrologerSchema = Joi.object({
        category: Joi.string().hex().length(24),
        name: Joi.string().trim(),
        email: Joi.string().email(),
        phone: Joi.string(),
        experience: Joi.number().min(0),
        specialization: Joi.array()
            .items(Joi.string())
            .min(1),
        languages: Joi.array().items(Joi.string()),
        profileImage: Joi.string().allow("", null),
        bio: Joi.string().allow(""),
        pricePerMinute: Joi.number().min(0),
        isActive: Joi.boolean(),
    }).min(1);

}

module.exports = AstrologerValidation;
