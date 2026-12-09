const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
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
            required: function () {
                return !this.isGuest;
            },
        },

        password: {
            type: String,
            required: function () {
                return !this.isGuest;
            },
        },


        role: {
            type: String,
            enum: ["user", "astrologer", "admin", "guest"],
            default: "user",
        },

        isGuest: {
            type: Boolean,
            default: false,
        },

        expiresAt: {
            type: Date,
            default: undefined,
        },

        isVerified: {
            type: Boolean,
            default: false,
        },

        refreshToken: {
            type: String,
            default: null,
        },

        verificationToken: {
            type: String,
            default: null,
        },

        verificationTokenExpires: {
            type: Date,
            default: null,
        },
    },
    {
        timestamps: true,
    }
);

userSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model("User", userSchema);