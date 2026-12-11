const asyncHandler = require("express-async-handler");
const Appointment = require("../../models/appointment.model");
const Astrologer = require("../../models/adminModel/astrolger.model");
const AppointmentValidation = require("../../validations/appointment.validation");
const MailService = require("../../services/MailService");
const SlotService = require("../../services/slotService");

class UserAppointmentController {

    static applyAppointment = asyncHandler(async (req, res) => {
        const { error, value } = AppointmentValidation.createSchema.validate(req.body);
        if (error) {
            return res.status(400).json({ success: false, message: error.details[0].message });
        }

        const astrologer = await Astrologer.findOne({ _id: value.astrologer, isActive: true });
        if (!astrologer) {
            return res.status(404).json({ success: false, message: "Astrologer not found" });
        }

        if (!SlotService.isFutureSlot(value.date, value.timeSlot)) {
            return res.status(400).json({ success: false, message: "Please select a future date and time" });
        }

        if (await SlotService.isSlotBooked(value.astrologer, value.date, value.timeSlot)) {
            return res.status(409).json({ success: false, message: "This slot is already booked" });
        }

        const duplicate = await Appointment.exists({
            user: req.user._id,
            astrologer: value.astrologer,
            date: value.date,
            timeSlot: value.timeSlot,
            status: { $in: ["pending", "approved"] }
        });
        if (duplicate) {
            return res.status(409).json({ success: false, message: "You already applied for this slot" });
        }

        const appointment = await Appointment.create({ ...value, user: req.user._id });

        MailService.appointmentApplied(req.user, {
            astrologerName: astrologer.name,
            date: appointment.date,
            timeSlot: appointment.timeSlot
        });

        return res.status(201).json({
            success: true,
            message: "Appointment request sent. Waiting for admin approval.",
            data: appointment
        });
    });


    static getAvailableSlots = asyncHandler(async (req, res) => {
        const { astrologerId, date } = req.query;

        if (!astrologerId || !SlotService.isValidDate(date)) {
            return res.status(400).json({
                success: false,
                message: "astrologerId and date (YYYY-MM-DD) are required"
            });
        }

        const slots = await SlotService.getAvailableSlots(astrologerId, date);

        return res.status(200).json({ success: true, data: slots });
    });


    static getMyAppointments = asyncHandler(async (req, res) => {
        const { status } = req.query;
        const filter = { user: req.user._id };
        if (status) filter.status = status;

        const appointments = await Appointment.find(filter)
            .populate("astrologer", "name")
            .sort({ createdAt: -1 });

        return res.status(200).json({ success: true, data: appointments });
    });


    static cancelAppointment = asyncHandler(async (req, res) => {
        const appointment = await Appointment.findOneAndUpdate(
            { _id: req.params.id, user: req.user._id, status: "pending" },
            { status: "cancelled" },
            { new: true }
        );

        if (!appointment) {
            return res.status(404).json({ success: false, message: "Pending appointment not found" });
        }

        return res.status(200).json({
            success: true,
            message: "Appointment cancelled",
            data: appointment
        });
    });
}

module.exports = UserAppointmentController;