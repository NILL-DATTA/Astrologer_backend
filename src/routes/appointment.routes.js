const express = require("express");
const router = express.Router();

const authMiddleware = require("../middlewares/auth.middleware");
const adminAuth = require("../middlewares/adminAuth.middleware");
const UserAppointmentController = require("../controllers/astrology/appointment.controller");
const AdminAppointmentController = require("../controllers/admin/appointment.controller");



router.get("/appointments/slots", authMiddleware, UserAppointmentController.getAvailableSlots);
router.get("/appointments/my", authMiddleware, UserAppointmentController.getMyAppointments);
router.post("/appointments", authMiddleware, UserAppointmentController.applyAppointment);
router.patch("/appointments/:id/cancel", authMiddleware, UserAppointmentController.cancelAppointment);


router.get("/admin/appointments", adminAuth, AdminAppointmentController.getAppointments);
router.patch("/admin/appointments/:id/approve", adminAuth, AdminAppointmentController.approveAppointment);
router.patch("/admin/appointments/:id/reject", adminAuth, AdminAppointmentController.rejectAppointment);

module.exports = router;