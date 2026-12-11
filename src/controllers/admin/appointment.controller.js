const asyncHandler = require("express-async-handler");

const Appointment = require("../../models/appointment.model");
const AppointmentValidation = require("../../validations/appointment.validation");
const MailService = require("../../config/mailService.config");
const SlotService = require("../../services/slotService");

class AdminAppointmentController {

    static STATUSES = ["pending", "approved", "rejected", "cancelled"];

    // LIST
    static getAppointments = asyncHandler(async (req, res) => {
        const { page = 1, limit = 10, status, astrologer, date } = req.query;

        if (status && !AdminAppointmentController.STATUSES.includes(status)) {
            return res.status(400).json({ success: false, message: "Invalid status" });
        }

        if (astrologer && !SlotService.isValidObjectId(astrologer)) {
            return res.status(400).json({ success: false, message: "Invalid astrologer id" });
        }

        if (date && !SlotService.isValidDate(date)) {
            return res.status(400).json({ success: false, message: "Invalid date, use YYYY-MM-DD" });
        }

        const filter = {};
        if (status) filter.status = status;
        if (astrologer) filter.astrologer = astrologer;
        if (date) filter.date = date;

        const pageNumber = Math.max(1, parseInt(page, 10) || 1);
        const limitNumber = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));

        const [appointments, total] = await Promise.all([
            Appointment.find(filter)
                .populate("user", "name email phone")
                .populate("astrologer", "name")
                .sort({ createdAt: -1 })
                .skip((pageNumber - 1) * limitNumber)
                .limit(limitNumber),
            Appointment.countDocuments(filter)
        ]);

        return res.status(200).json({
            success: true,
            data: appointments,
            pagination: {
                total,
                page: pageNumber,
                limit: limitNumber,
                totalPages: Math.ceil(total / limitNumber)
            }
        });
    });


    // APPROVE
    static approveAppointment = asyncHandler(async (req, res) => {
        if (!SlotService.isValidObjectId(req.params.id)) {
            return res.status(400).json({ success: false, message: "Invalid appointment id" });
        }

        const { error, value } = AppointmentValidation.approveSchema.validate(req.body);
        if (error) {
            return res.status(400).json({ success: false, message: error.details[0].message });
        }

        let appointment;
        try {
            appointment = await Appointment.findOneAndUpdate(
                { _id: req.params.id, status: "pending" },
                { ...value, status: "approved", reviewedAt: new Date() },
                { returnDocument: "after" }
            )
                .populate("user", "name email")
                .populate("astrologer", "name");
        } catch (err) {
            if (err.code === 11000) {
                return res.status(409).json({
                    success: false,
                    message: "Another appointment is already approved for this slot"
                });
            }
            throw err;
        }

        if (!appointment) {
            return res.status(404).json({ success: false, message: "Pending appointment not found" });
        }

        MailService.appointmentApproved(appointment.user, {
            astrologerName: appointment.astrologer.name,
            date: appointment.date,
            timeSlot: appointment.timeSlot,
            meetingLink: appointment.meetingLink,
            adminNote: appointment.adminNote
        });

        return res.status(200).json({
            success: true,
            message: "Appointment approved",
            data: appointment
        });
    });


    // REJECT
    static rejectAppointment = asyncHandler(async (req, res) => {
        if (!SlotService.isValidObjectId(req.params.id)) {
            return res.status(400).json({ success: false, message: "Invalid appointment id" });
        }

        const { error, value } = AppointmentValidation.rejectSchema.validate(req.body);
        if (error) {
            return res.status(400).json({ success: false, message: error.details[0].message });
        }

        const appointment = await Appointment.findOneAndUpdate(
            { _id: req.params.id, status: "pending" },
            { adminNote: value.adminNote, status: "rejected", reviewedAt: new Date() },
            { returnDocument: "after" }
        )
            .populate("user", "name email")
            .populate("astrologer", "name");

        if (!appointment) {
            return res.status(404).json({ success: false, message: "Pending appointment not found" });
        }

        MailService.appointmentRejected(appointment.user, {
            astrologerName: appointment.astrologer.name,
            date: appointment.date,
            timeSlot: appointment.timeSlot,
            adminNote: appointment.adminNote
        });

        return res.status(200).json({
            success: true,
            message: "Appointment rejected",
            data: appointment
        });
    });
}

module.exports = AdminAppointmentController;