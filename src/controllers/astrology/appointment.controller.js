const User = require("../../models/user.model");
const asyncHandler = require("express-async-handler");
class UserAppointmentController {

    static async #getUser(req) {
        const userId = req.user.id || req.user._id || req.user.userId;
        return User.findById(userId).select("name email");
    }

    static applyAppointment = asyncHandler(async (req, res) => {
        const { error, value } = AppointmentValidation.createSchema.validate(req.body);
        if (error) {
            return res.status(400).json({ success: false, message: error.details[0].message });
        }

        const user = await UserAppointmentController.#getUser(req);
        if (!user) {
            return res.status(401).json({ success: false, message: "User not found" });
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
            user: user._id,
            astrologer: value.astrologer,
            date: value.date,
            timeSlot: value.timeSlot,
            status: { $in: ["pending", "approved"] }
        });
        if (duplicate) {
            return res.status(409).json({ success: false, message: "You already applied for this slot" });
        }

        const appointment = await Appointment.create({ ...value, user: user._id });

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

    static getMyAppointments = asyncHandler(async (req, res) => {
        const userId = req.user.id || req.user._id || req.user.userId;
        const filter = { user: userId };
        if (req.query.status) filter.status = req.query.status;

        const appointments = await Appointment.find(filter)
            .populate("astrologer", "name")
            .sort({ createdAt: -1 });

        return res.status(200).json({ success: true, data: appointments });
    });

    static cancelAppointment = asyncHandler(async (req, res) => {
        const userId = req.user.id || req.user._id || req.user.userId;

        const appointment = await Appointment.findOneAndUpdate(
            { _id: req.params.id, user: userId, status: "pending" },
            { status: "cancelled" },
            { new: true }
        );

        if (!appointment) {
            return res.status(404).json({ success: false, message: "Pending appointment not found" });
        }

        return res.status(200).json({ success: true, message: "Appointment cancelled", data: appointment });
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
}

module.exports = UserAppointmentController;