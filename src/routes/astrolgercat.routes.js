
const express = require("express");
const router = express.Router();

const UserCategoryController = require("../controllers/astrology/category.controller");

// Get all active categories
router.get(
    "/categories",
    UserCategoryController.getActiveCategories
);

// Get category-wise astrologers
router.get(
    "/categories/:slug/astrologers",
    UserCategoryController.getCategoryWiseAstrologers
);

module.exports = router;
