const express = require("express");
const router = express.Router();

const authRoutes = require("./auth.routes");
const astrologyRoutes = require("./astrology.routes");
const adminRoutes = require("./admin/gemsstone.routes");
router.use("/auth", authRoutes);
router.use("/astrology", astrologyRoutes);
router.use("/admin", adminRoutes);
module.exports = router;
