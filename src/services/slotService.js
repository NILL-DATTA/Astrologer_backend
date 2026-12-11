const mongoose = require("mongoose");
const Appointment = require("../models/appointment.model");
const Astrologer = require("../models/adminModel/astrolger.model");

class SlotService {
    static SLOTS = [
        "10:00-10:30", "10:30-11:00", "11:00-11:30", "11:30-12:00",
        "14:00-14:30", "14:30-15:00", "15:00-15:30", "15:30-16:00",
        "17:00-17:30", "17:30-18:00"
    ];

    static DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

    static isValidObjectId(id) {
        return mongoose.Types.ObjectId.isValid(id) && String(id).length === 24;
    }

    static isValidDate(date) {
        if (!this.DATE_REGEX.test(date || "")) return false;

        const [y, m, d] = date.split("-").map(Number);
        const dt = new Date(Date.UTC(y, m - 1, d));

        return (
            dt.getUTCFullYear() === y &&
            dt.getUTCMonth() === m - 1 &&
            dt.getUTCDate() === d
        );
    }

    static isFutureSlot(date, timeSlot) {
        const start = timeSlot.split("-")[0];
        return new Date(`${date}T${start}:00+05:30`) > new Date();
    }

    static async isActiveAstrologer(astrologerId) {
        return Astrologer.exists({ _id: astrologerId, isActive: true });
    }

    static async isSlotBooked(astrologerId, date, timeSlot) {
        return Appointment.exists({
            astrologer: astrologerId,
            date,
            timeSlot,
            status: "approved"
        });
    }

    static async getAvailableSlots(astrologerId, date) {
        const approved = await Appointment.find({
            astrologer: astrologerId,
            date,
            status: "approved"
        }).select("timeSlot");

        const booked = approved.map(a => a.timeSlot);

        return this.SLOTS.map(timeSlot => ({
            timeSlot,
            available: !booked.includes(timeSlot) && this.isFutureSlot(date, timeSlot)
        }));
    }
}

module.exports = SlotService;