const express = require("express");
const router = express.Router();


const UserAppointmentController = require("../controllers/astrology/appointment.controller");
const verifyAccessToken = require("../middlewares/verify.middleware");
const RoleMiddleware = require("../middlewares/auth.middleware");
const AdminAppointmentController = require("../controllers/admin/appointment.controller");



/* USER */
router.get("/appointments/slots", verifyAccessToken, UserAppointmentController.getAvailableSlots);
router.get("/appointments/my", verifyAccessToken, UserAppointmentController.getMyAppointments);
router.post("/appointments", verifyAccessToken, UserAppointmentController.applyAppointment);
router.patch("/appointments/:id/cancel", verifyAccessToken, UserAppointmentController.cancelAppointment);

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