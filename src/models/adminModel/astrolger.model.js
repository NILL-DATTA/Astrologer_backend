
const mongoose = require("mongoose");

const astrologerSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
        },
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
        },
        phone: {
            type: String,
            required: true,
        },
        experience: {
            type: Number,
            required: true,
            min: 0,
        },
        specialization: {
            type: [String],
            required: true,
        },

        category: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "AstrologerCategory",
            required: true,
        },
        languages: {
            type: [String],
            default: [],
        },
        profileImage: {
            type: String,
            default: null,
        },
        bio: {
            type: String,
            default: "",
        },
        pricePerMinute: {
            type: Number,
            required: true,
            min: 0,
        },
        isActive: {
            type: Boolean,
            default: true,
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model("Astrologer", astrologerSchema);
