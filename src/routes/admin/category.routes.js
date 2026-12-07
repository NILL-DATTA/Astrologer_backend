
const express = require("express");
const router = express.Router();

const AstrologerCategoryController = require("../../controllers/admin/category.controller");
const verifyAccessToken = require("../../middlewares/verify.middleware");

const RoleMiddleware = require("../../middlewares/auth.middleware");

router.use(verifyAccessToken, RoleMiddleware.validateRole);
// Add category
router.post("/add", AstrologerCategoryController.addCategory);

// Get all categories
router.get("/", AstrologerCategoryController.getCategories);

// Get category by ID
router.get("/:id", AstrologerCategoryController.getCategoryById);

// Update category
router.put("/:id", AstrologerCategoryController.updateCategory);

// Delete category
router.delete("/:id", AstrologerCategoryController.deleteCategory);

module.exports = router;
