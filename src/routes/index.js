const express = require("express");
const router = express.Router();

const authRoutes = require("./auth.routes");
const astrologyRoutes = require("./astrology.routes");

router.use("/auth", authRoutes);
router.use("/astrology", astrologyRoutes);

module.exports = router;
