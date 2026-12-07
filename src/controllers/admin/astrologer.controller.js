
const Astrologer = require("../../models/adminModel/astrolger.model");
const Category = require("../../models/adminModel/category.model");

const asyncHandler = require("express-async-handler");

const AstrologerValidation = require("../../validations/astrologer.validation");

const mongoose = require("mongoose");

class AstrologerController {

    // Add Astrologer
    static addAstrologer = asyncHandler(async (req, res) => {

        const { error, value } =
            AstrologerValidation.createAstrologerSchema.validate(req.body);

        if (error) {
            return res.status(400).json({
                success: false,
                message: error.details[0].message,
            });
        }

        // Check category exists
        const category = await Category.findOne({
            _id: value.category,
            isActive: true,
        });

        if (!category) {
            return res.status(400).json({
                success: false,
                message: "Invalid or inactive category",
            });
        }

        const astrologer = await Astrologer.create(value);

        const result = await Astrologer.findById(astrologer._id)
            .populate("category", "name slug");

        return res.status(201).json({
            success: true,
            message: "Astrologer added successfully",
            data: result,
        });

    });


    static getAstrologers = asyncHandler(async (req, res) => {

        const {
            page = 1,
            limit = 10,
            search = "",
            category = "",
        } = req.query;

        const filter = {};

        if (search) {
            filter.name = {
                $regex: search,
                $options: "i",
            };
        }

        // Category wise filter
        if (category) {

            if (!mongoose.Types.ObjectId.isValid(category)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid category ID",
                });
            }

            const categoryExists = await Category.findOne({
                _id: category,
                isActive: true,
            });

            if (!categoryExists) {
                return res.status(404).json({
                    success: false,
                    message: "Category not found",
                });
            }

            filter.category = categoryExists._id;
        }

        const astrologers = await Astrologer.find(filter)
            .populate("category", "name slug")
            .sort({ createdAt: -1 })
            .skip((Number(page) - 1) * Number(limit))
            .limit(Number(limit));

        const total = await Astrologer.countDocuments(filter);

        return res.status(200).json({
            success: true,
            data: astrologers,
            pagination: {
                total,
                page: Number(page),
                limit: Number(limit),
                totalPages: Math.ceil(total / Number(limit)),
            },
        });

    });


    // Get Astrologer By ID
    static getAstrologerById = asyncHandler(async (req, res) => {

        const astrologer = await Astrologer.findById(req.params.id)
            .populate("category", "name slug");

        if (!astrologer) {
            return res.status(404).json({
                success: false,
                message: "Astrologer not found",
            });
        }

        return res.status(200).json({
            success: true,
            data: astrologer,
        });

    });


    // Update Astrologer
    static updateAstrologer = asyncHandler(async (req, res) => {

        const { error, value } =
            AstrologerValidation.updateAstrologerSchema.validate(req.body);

        if (error) {
            return res.status(400).json({
                success: false,
                message: error.details[0].message,
            });
        }

        // Check category if provided
        if (value.category) {

            if (!mongoose.Types.ObjectId.isValid(value.category)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid category ID",
                });
            }

            const category = await Category.findOne({
                _id: value.category,
                isActive: true,
            });

            if (!category) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid or inactive category",
                });
            }
        }

        const astrologer = await Astrologer.findByIdAndUpdate(
            req.params.id,
            value,
            {
                new: true,
                runValidators: true,
            }
        ).populate("category", "name slug");

        if (!astrologer) {
            return res.status(404).json({
                success: false,
                message: "Astrologer not found",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Astrologer updated successfully",
            data: astrologer,
        });

    });


    // Delete Astrologer
    static deleteAstrologer = asyncHandler(async (req, res) => {

        const astrologer = await Astrologer.findByIdAndDelete(req.params.id);

        if (!astrologer) {
            return res.status(404).json({
                success: false,
                message: "Astrologer not found",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Astrologer deleted successfully",
        });

    });

}

module.exports = AstrologerController;
