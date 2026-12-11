const express = require("express");
const router = express.Router();

const authRoutes = require("./auth.routes");
const astrologyRoutes = require("./astrology.routes");
const adminRoutes = require("./admin/gemsstone.routes");
const astrologerRoutes = require("./admin/astrologer.routes");
const userGemstoneRoutes = require("./gemstone.route");
const adminCategoryRoutes = require("./admin/category.routes");
const userCategoryRoutes = require("./astrolgercat.routes");
const userCartRoutes = require("../routes/cart.routes")
const appointmentRoutes = require("./appointment.routes");
router.use("/auth", authRoutes)
router.use("/astrology", astrologyRoutes);
router.use("/admin", adminRoutes);
router.use("/astrologer", astrologerRoutes);
router.use("/gemstone", userGemstoneRoutes);
router.use("/admin/category", adminCategoryRoutes);
router.use("/user/categories", userCategoryRoutes);
router.use("/user/carts", userCartRoutes);
router.use("/appointments",appointmentRoutes)
module.exports = router;
