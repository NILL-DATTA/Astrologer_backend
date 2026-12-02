
const Astrologer = require("../../models/adminModel/astrolger.model");
const asyncHandler = require("express-async-handler");
const AstrologerValidation = require("../../validations/astrologer.validation");

class AstrologerController {

    static addAstrologer = asyncHandler(async (req, res) => {

        const { error, value } =
            AstrologerValidation.createAstrologerSchema.validate(req.body);

        if (error) {
            return res.status(400).json({
                success: false,
                message: error.details[0].message,
            });
        }

        const astrologer = await Astrologer.create(value);

        return res.status(201).json({
            success: true,
            message: "Astrologer added successfully",
            data: astrologer,
        });

    });

    static getAstrologers = asyncHandler(async (req, res) => {
        const {
            page = 1,
            limit = 10,
            search = "",
        } = req.query;

        const filter = {};

        if (search) {
            filter.name = { $regex: search, $options: "i" };
        }

        const astrologers = await Astrologer.find(filter)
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

    static getAstrologerById = asyncHandler(async (req, res) => {
        const astrologer = await Astrologer.findById(req.params.id);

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




    static updateAstrologer = asyncHandler(async (req, res) => {

        const { error, value } =
            AstrologerValidation.updateAstrologerSchema.validate(req.body);

        if (error) {
            return res.status(400).json({
                success: false,
                message: error.details[0].message,
            });
        }

        const astrologer = await Astrologer.findByIdAndUpdate(
            req.params.id,
            value,
            {
                new: true,
                runValidators: true,
            }
        );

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


    // Delete astrologer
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
