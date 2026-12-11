const mongoose = require("mongoose");

const appointmentSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        astrologer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Astrologer",
            required: true
        },

        date: { type: String, required: true },       
        timeSlot: { type: String, required: true },   

        note: { type: String, trim: true, default: "" },

        status: {
            type: String,
            enum: ["pending", "approved", "rejected", "cancelled"],
            default: "pending"
        },

        adminNote: { type: String, default: "" },
        meetingLink: { type: String, default: "" },
        reviewedAt: { type: Date }
    },
    { timestamps: true, versionKey: false }
);

appointmentSchema.index(
    { user: 1, astrologer: 1, date: 1, timeSlot: 1 },
    {
        unique: true,
        partialFilterExpression: { status: { $in: ["pending", "approved"] } }
    }
);

appointmentSchema.index(
    { astrologer: 1, date: 1, timeSlot: 1 },
    {
        unique: true,
        partialFilterExpression: { status: "approved" }
    }
);

appointmentSchema.index({ user: 1, createdAt: -1 });
appointmentSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model("Appointment", appointmentSchema);