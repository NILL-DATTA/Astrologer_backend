
const Category = require("../../models/adminModel/category.model");
const Astrologer = require("../../models/adminModel/astrolger.model");
const asyncHandler = require("express-async-handler");

class UserCategoryController {

    // Get all active categories
    static getActiveCategories = asyncHandler(async (req, res) => {
        const categories = await Category.find({ isActive: true })
            .select("name slug description")
            .sort({ name: 1 });

        return res.status(200).json({
            success: true,
            total: categories.length,
            data: categories,
        });
    });


    // Get category-wise astrologers
    static getCategoryWiseAstrologers = asyncHandler(async (req, res) => {
        const { slug } = req.params;
        const {
            page = 1,
            limit = 10,
            search = "",
        } = req.query;

        // Find active category by slug
        const category = await Category.findOne({
            slug: slug.toLowerCase(),
            isActive: true,
        });

        if (!category) {
            return res.status(404).json({
                success: false,
                message: "Category not found",
            });
        }

        // Pagination validation
        const pageNumber = Math.max(1, parseInt(page, 10) || 1);
        const limitNumber = Math.min(
            100,
            Math.max(1, parseInt(limit, 10) || 10)
        );

        // Astrologer filter
        const filter = {
            category: category._id,
            isActive: true,
        };

        if (search.trim()) {
            filter.name = {
                $regex: search.trim(),
                $options: "i",
            };
        }

        const astrologers = await Astrologer.find(filter)
            .populate("category", "name slug")
            .sort({ createdAt: -1 })
            .skip((pageNumber - 1) * limitNumber)
            .limit(limitNumber);

        const total = await Astrologer.countDocuments(filter);

        return res.status(200).json({
            success: true,
            message: "Category-wise astrologers fetched successfully",
            category: {
                _id: category._id,
                name: category.name,
                slug: category.slug,
            },
            data: astrologers,
            pagination: {
                total,
                page: pageNumber,
                limit: limitNumber,
                totalPages: Math.ceil(total / limitNumber),
            },
        });
    });

}

module.exports = UserCategoryController;
