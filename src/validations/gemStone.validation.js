
const Joi = require("joi");

class GemstoneValidation {

  // PUBLIC GEMSTONE QUERY VALIDATION
  static getGemstones = Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(10),
    search: Joi.string().trim().allow("").optional(),
    category: Joi.string().trim().optional(),
    planet: Joi.string().trim().optional(),
    sortBy: Joi.string().valid("name", "price", "createdAt").default("createdAt"),
    order: Joi.string().valid("asc", "desc").default("desc")
  });

  // PUBLIC GEMSTONE ID PARAM VALIDATION
  static getGemstoneById = Joi.object({
    id: Joi.string().hex().length(24).required()
  });

  // CREATE GEMSTONE VALIDATION
  static createGemstone = Joi.object({
    name: Joi.string().trim().required(),
    slug: Joi.string().trim().optional(),
    hindiName: Joi.string().trim().allow("").optional(),
    planet: Joi.string().trim().required(),
    category: Joi.string().trim().required(),

    description: Joi.string().allow("").optional(),

    benefits: Joi.array()
      .items(Joi.string().trim())
      .optional(),

    weight: Joi.object({
      min: Joi.number().min(0).optional(),
      max: Joi.number().min(0).optional(),
      unit: Joi.string().optional()
    }).optional(),

    metal: Joi.array()
      .items(Joi.string())
      .optional(),

    suitableFor: Joi.array()
      .items(Joi.string())
      .optional(),

    image: Joi.string().allow("").optional(),

    gallery: Joi.array()
      .items(Joi.string())
      .optional(),

    price: Joi.number().min(0).optional(),

    wearingFinger: Joi.string().allow("").optional(),
    wearingDay: Joi.string().allow("").optional(),
    wearingMantra: Joi.string().allow("").optional(),

    status: Joi.string()
      .valid("active", "inactive")
      .default("active")
  });


  // UPDATE GEMSTONE VALIDATION
  static updateGemstone = Joi.object({
    name: Joi.string().trim(),
    slug: Joi.string().trim(),
    hindiName: Joi.string().trim().allow(""),
    planet: Joi.string().trim(),
    category: Joi.string().trim(),
    description: Joi.string().allow(""),

    benefits: Joi.array().items(Joi.string()),

    weight: Joi.object({
      min: Joi.number().min(0),
      max: Joi.number().min(0),
      unit: Joi.string()
    }),

    metal: Joi.array().items(Joi.string()),
    suitableFor: Joi.array().items(Joi.string()),
    image: Joi.string().allow(""),
    gallery: Joi.array().items(Joi.string()),
    price: Joi.number().min(0),
    wearingFinger: Joi.string().allow(""),
    wearingDay: Joi.string().allow(""),
    wearingMantra: Joi.string().allow(""),
    status: Joi.string().valid("active", "inactive")
  }).min(1);


  // STATUS VALIDATION
  static updateStatus = Joi.object({
    status: Joi.string()
      .valid("active", "inactive")
      .required()
  });

}

module.exports = GemstoneValidation;
