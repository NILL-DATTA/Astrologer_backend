const mongoose = require("mongoose");

const astrologyProfileSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            unique: true,
            index: true,
        },

        dateOfBirth: {
            type: Date,
            required: true,
        },

        timeOfBirth: {
            type: String,
            required: true,
        },

        // Timezone offset (in hours) of the birth place at the time of birth,
        // e.g. 5.5 for India (IST), -5 for New York (EST).
        // REQUIRED for correct Kundli calculation: without it the birth time
        // cannot be converted to an unambiguous UTC instant.
        timezone: {
            type: Number,
            required: true,
            min: -12,
            max: 14,
        },

        birthPlace: {
            city: {
                type: String,
                required: true,
            },

            state: {
                type: String,
                required: true,
            },

            country: {
                type: String,
                required: true,
            },

            latitude: {
                type: Number,
                required: true,
            },

            longitude: {
                type: Number,
                required: true,
            },
        },

        gender: {
            type: String,
            enum: ["male", "female", "other"],
        },
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model(
    "AstrologyProfile",
    astrologyProfileSchema
);