const Joi = require("joi");
const SlotService = require("../services/slotService");

class AppointmentValidation {

  static createSchema = Joi.object({
    astrologer: Joi.string().hex().length(24).required()
      .messages({
        "string.length": "Invalid astrologer id",
        "string.hex": "Invalid astrologer id",
        "any.required": "Astrologer is required"
      }),

    date: Joi.string().pattern(SlotService.DATE_REGEX).required()
      .messages({
        "string.pattern.base": "Date format must be YYYY-MM-DD",
        "any.required": "Date is required"
      }),

    timeSlot: Joi.string().valid(...SlotService.SLOTS).required()
      .messages({
        "any.only": "Invalid time slot",
        "any.required": "Time slot is required"
      }),

    note: Joi.string().trim().max(500).allow("")
  });

  static approveSchema = Joi.object({
    adminNote: Joi.string().trim().max(500).allow(""),
    meetingLink: Joi.string().uri().allow("")
  });

  static rejectSchema = Joi.object({
    adminNote: Joi.string().trim().min(3).max(500).required()
      .messages({
        "any.required": "Reject reason is required",
        "string.min": "Reject reason must be at least 3 characters"
      })
  });
}

module.exports = AppointmentValidation;