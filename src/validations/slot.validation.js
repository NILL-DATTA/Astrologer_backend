const Joi = require("joi");
const SlotService = require("../services/slotService");

class AppointmentValidation {
    static createSchema = Joi.object({
        astrologer: Joi.string().hex().length(24).required(),
        date: Joi.string().pattern(SlotService.DATE_REGEX).required()
            .messages({ "string.pattern.base": "Date format must be YYYY-MM-DD" }),
        timeSlot: Joi.string().valid(...SlotService.SLOTS).required(),
        note: Joi.string().trim().max(500).allow("")
    });

    static approveSchema = Joi.object({
        adminNote: Joi.string().trim().max(500).allow(""),
        meetingLink: Joi.string().uri().allow("")
    });

    static rejectSchema = Joi.object({
        adminNote: Joi.string().trim().min(3).max(500).required()
            .messages({ "any.required": "Reject reason is required" })
    });
}

module.exports = AppointmentValidation;