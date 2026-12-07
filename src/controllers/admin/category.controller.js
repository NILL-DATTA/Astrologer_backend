
const Category = require("../../models/adminModel/category.model");
const Astrologer = require("../../models/adminModel/astrolger.model");

const asyncHandler = require("express-async-handler");

const CategoryValidation = require(
    "../../validations/category.validate"
);

const mongoose = require("mongoose");

class AstrologerCategoryController {

    // Add Category
    static addCategory = asyncHandler(async (req, res) => {

        const { error, value } =
            CategoryValidation.createCategorySchema.validate(req.body);

        if (error) {
            return res.status(400).json({
                success: false,
                message: error.details[0].message,
            });
        }

        const existingCategory = await Category.findOne({
            $or: [
                { name: value.name },
                { slug: value.slug },
            ],
        });

        if (existingCategory) {
            return res.status(409).json({
                success: false,
                message: "Category already exists",
            });
        }

        const category = await Category.create(value);

        return res.status(201).json({
            success: true,
            message: "Category added successfully",
            data: category,
        });

    });


    // Get All Categories
    static getCategories = asyncHandler(async (req, res) => {

        const categories = await Category.find()
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            total: categories.length,
            data: categories,
        });

    });


    // Get Category By ID
    static getCategoryById = asyncHandler(async (req, res) => {

        const category = await Category.findById(req.params.id);

        if (!category) {
            return res.status(404).json({
                success: false,
                message: "Category not found",
            });
        }

        return res.status(200).json({
            success: true,
            data: category,
        });

    });


    // Update Category
    static updateCategory = asyncHandler(async (req, res) => {

        const { error, value } =
            CategoryValidation.updateCategorySchema.validate(req.body);

        if (error) {
            return res.status(400).json({
                success: false,
                message: error.details[0].message,
            });
        }

        if (value.name || value.slug) {
            const conditions = [];
            if (value.name) conditions.push({ name: value.name });
            if (value.slug) conditions.push({ slug: value.slug });

            const existingCategory = await Category.findOne({
                _id: { $ne: req.params.id },
                $or: conditions,
            });

            if (existingCategory) {
                return res.status(409).json({
                    success: false,
                    message: "Category name or slug already exists",
                });
            }
        }

        const category = await Category.findByIdAndUpdate(
            req.params.id,
            value,
            {
                new: true,
                runValidators: true,
            }
        );

        if (!category) {
            return res.status(404).json({
                success: false,
                message: "Category not found",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Category updated successfully",
            data: category,
        });

    });


    // Delete Category
    static deleteCategory = asyncHandler(async (req, res) => {

        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid category ID",
            });
        }

        const category = await Category.findById(id);

        if (!category) {
            return res.status(404).json({
                success: false,
                message: "Category not found",
            });
        }

        // Check assigned astrologers
        const astrologerExists = await Astrologer.exists({
            category: category._id,
        });

        if (astrologerExists) {
            return res.status(400).json({
                success: false,
                message: "Cannot delete category. Astrologers are assigned to this category.",
            });
        }

        await Category.findByIdAndDelete(id);

        return res.status(200).json({
            success: true,
            message: "Category deleted successfully",
        });

    });

}

module.exports = AstrologerCategoryController;
