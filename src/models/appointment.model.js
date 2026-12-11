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
        reviewedAt: { type: Date },

        // Cancelled/rejected hole eta set hobe, tarpor MongoDB nijei delete korbe
        expireAt: { type: Date }
    },
    { timestamps: true, versionKey: false }
);

// 1. Ek user, ek slot e shudhu ekta active (pending/approved) request
appointmentSchema.index(
    { user: 1, astrologer: 1, date: 1, timeSlot: 1 },
    {
        unique: true,
        partialFilterExpression: { status: { $in: ["pending", "approved"] } }
    }
);

// 2. Ek astrologer er ek slot e shudhu ekta APPROVED appointment
appointmentSchema.index(
    { astrologer: 1, date: 1, timeSlot: 1 },
    {
        unique: true,
        partialFilterExpression: { status: "approved" }
    }
);

// 3. TTL: expireAt somoy ashle document auto delete
appointmentSchema.index({ expireAt: 1 }, { expireAfterSeconds: 0 });

appointmentSchema.index({ user: 1, createdAt: -1 });
appointmentSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model("Appointment", appointmentSchema);