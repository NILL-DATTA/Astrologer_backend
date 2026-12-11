const asyncHandler = require("express-async-handler");

const Appointment = require("../../models/appointment.model");
const User = require("../../models/user.model");
const Astrologer = require("../../models/adminModel/astrolger.model");

const AppointmentValidation = require("../../validations/appointment.validation");
const MailService = require("../../config/mailService.config");
const SlotService = require("../../services/slotService");

class UserAppointmentController {

    static #userId(req) {
        return req.user.id || req.user._id || req.user.userId;
    }

    // APPLY
    static applyAppointment = asyncHandler(async (req, res) => {
        const { error, value } = AppointmentValidation.createSchema.validate(req.body);
        if (error) {
            return res.status(400).json({ success: false, message: error.details[0].message });
        }

        if (!SlotService.isValidDate(value.date)) {
            return res.status(400).json({ success: false, message: "Invalid date" });
        }

        if (!SlotService.isFutureSlot(value.date, value.timeSlot)) {
            return res.status(400).json({ success: false, message: "Please select a future date and time" });
        }

        const user = await User.findById(UserAppointmentController.#userId(req)).select("name email");
        if (!user) {
            return res.status(401).json({ success: false, message: "User not found" });
        }

        const astrologer = await Astrologer.findOne({ _id: value.astrologer, isActive: true });
        if (!astrologer) {
            return res.status(404).json({ success: false, message: "Astrologer not found" });
        }

        if (await SlotService.isSlotBooked(value.astrologer, value.date, value.timeSlot)) {
            return res.status(409).json({ success: false, message: "This slot is already booked" });
        }

        let appointment;
        try {
            appointment = await Appointment.create({ ...value, user: user._id });
        } catch (err) {
            // unique index: same user same slot e already pending/approved
            if (err.code === 11000) {
                return res.status(409).json({ success: false, message: "You already applied for this slot" });
            }
            throw err;
        }

        MailService.appointmentApplied(user, {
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


    // AVAILABLE SLOTS
    static getAvailableSlots = asyncHandler(async (req, res) => {
        const { astrologerId, date } = req.query;

        if (!SlotService.isValidObjectId(astrologerId)) {
            return res.status(400).json({ success: false, message: "Invalid astrologerId" });
        }

        if (!SlotService.isValidDate(date)) {
            return res.status(400).json({ success: false, message: "Invalid date, use YYYY-MM-DD" });
        }

        if (!(await SlotService.isActiveAstrologer(astrologerId))) {
            return res.status(404).json({ success: false, message: "Astrologer not found" });
        }

        const slots = await SlotService.getAvailableSlots(astrologerId, date);

        return res.status(200).json({ success: true, data: slots });
    });


    // MY APPOINTMENTS
    static getMyAppointments = asyncHandler(async (req, res) => {
        const filter = { user: UserAppointmentController.#userId(req) };

        if (req.query.status) {
            const allowed = ["pending", "approved", "rejected", "cancelled"];
            if (!allowed.includes(req.query.status)) {
                return res.status(400).json({ success: false, message: "Invalid status" });
            }
            filter.status = req.query.status;
        }

        const appointments = await Appointment.find(filter)
            .populate("astrologer", "name")
            .sort({ createdAt: -1 });

        return res.status(200).json({ success: true, data: appointments });
    });


    // CANCEL
    static cancelAppointment = asyncHandler(async (req, res) => {
        if (!SlotService.isValidObjectId(req.params.id)) {
            return res.status(400).json({ success: false, message: "Invalid appointment id" });
        }

        const appointment = await Appointment.findOneAndUpdate(
            {
                _id: req.params.id,
                user: UserAppointmentController.#userId(req),
                status: "pending"
            },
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