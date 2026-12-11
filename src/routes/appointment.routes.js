const express = require("express");
const { rateLimit } = require("express-rate-limit");
const router = express.Router();

const UserAppointmentController = require("../controllers/astrology/appointment.controller");
const verifyAccessToken = require("../middlewares/verify.middleware");
const RoleMiddleware = require("../middlewares/auth.middleware");
const AdminAppointmentController = require("../controllers/admin/appointment.controller");

const applyLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    limit: 10,                
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator: (req) => String(req.user?.id || req.user?._id || req.user?.userId || req.ip),
    validate: { keyGeneratorIpFallback: false }, 
    message: { success: false, message: "Too many requests, try again later" }
});

/* USER */
router.get("/appointments/slots", verifyAccessToken, UserAppointmentController.getAvailableSlots);
router.get("/appointments/my", verifyAccessToken, UserAppointmentController.getMyAppointments);
router.post("/appointments", verifyAccessToken, applyLimiter, UserAppointmentController.applyAppointment);
router.patch("/appointments/:id/cancel", verifyAccessToken, applyLimiter, UserAppointmentController.cancelAppointment);

/* ADMIN */
router.get(
    "/admin/appointments",
    verifyAccessToken, RoleMiddleware.validateRole,
    AdminAppointmentController.getAppointments
);
router.patch(
    "/admin/appointments/:id/approve",
    verifyAccessToken, RoleMiddleware.validateRole,
    AdminAppointmentController.approveAppointment
);
router.patch(
    "/admin/appointments/:id/reject",
    verifyAccessToken, RoleMiddleware.validateRole,
    AdminAppointmentController.rejectAppointment
);

module.exports = router;