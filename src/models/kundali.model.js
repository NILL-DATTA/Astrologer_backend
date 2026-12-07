const mongoose = require("mongoose");

const kundaliSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            unique: true,
        },

        astrologyProfile: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "AstrologyProfile",
            required: true,
        },

        birthDetails: {
            dateOfBirth: {
                type: Date,
                required: true,
            },

            timeOfBirth: {
                type: String,
                required: true,
            },

            birthPlace: {
                type: String,
                required: true,
            },
        },

        lagna: {
            sign: String,
            degree: Number,
        },

        rashi: {
            sign: String,
            degree: Number,
        },

        nakshatra: {
            name: String,
            pada: Number,
        },

        planets: [
            {
                planet: String,
                sign: String,
                degree: Number,
                house: Number,
                retrograde: {
                    type: Boolean,
                    default: false,
                },
            },
        ],

        houses: [
            {
                house: Number,
                sign: String,
                degree: Number,
            },
        ],

        dasha: [
            {
                planet: String,
                startDate: Date,
                endDate: Date,
            },
        ],

        yogas: [
            {
                name: String,
                description: String,
            },
        ],

        doshas: [
            {
                name: String,
                present: Boolean,
                description: String,
            },
        ],
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model("Kundali", kundaliSchema);