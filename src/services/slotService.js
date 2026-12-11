const Appointment = require("../models/appointment.model");

class SlotService {
    static SLOTS = [
        "10:00-10:30", "10:30-11:00", "11:00-11:30", "11:30-12:00",
        "14:00-14:30", "14:30-15:00", "15:00-15:30", "15:30-16:00",
        "17:00-17:30", "17:30-18:00"
    ];

    static DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

    static isValidDate(date) {
        return this.DATE_REGEX.test(date || "");
    }

    static isFutureSlot(date, timeSlot) {
        const start = timeSlot.split("-")[0];
        return new Date(`${date}T${start}:00+05:30`) > new Date();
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