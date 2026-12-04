
const express = require("express");
const router = express.Router();

const AstrologerCategoryController = require("../../controllers/admin/category.controller");

const { verifyAdmin } = require("../../middleware/adminAuth");

const RoleMiddleware = require("../../middlewares/auth.middleware");

router.use(RoleMiddleware.validateRole);
// Add category
router.post("/add", RoleMiddleware, AstrologerCategoryController.addCategory);

// Get all categories
router.get("/", RoleMiddleware, AstrologerCategoryController.getCategories);

// Get category by ID
router.get("/:id", RoleMiddleware, AstrologerCategoryController.getCategoryById);

// Update category
router.put("/:id", RoleMiddleware, AstrologerCategoryController.updateCategory);

// Delete category
router.delete("/:id", RoleMiddleware, AstrologerCategoryController.deleteCategory);

module.exports = router;
