const express = require("express");
const router = express.Router();

const authRoutes = require("./auth.routes");
const astrologyRoutes = require("./astrology.routes");
const adminRoutes = require("./admin/gemsstone.routes");
const astrologerRoutes = require("./admin/astrologer.routes");
const userGemstoneRoutes = require("./gemstone.route");
const userCategoryRoutes = require("./admin/category.routes");
router.use("/auth", authRoutes);
router.use("/astrology", astrologyRoutes);
router.use("/admin", adminRoutes);
router.use("/astrologer", astrologerRoutes);
router.use("/gemstone", userGemstoneRoutes);
router.use("/category", userCategoryRoutes);
module.exports = router;
