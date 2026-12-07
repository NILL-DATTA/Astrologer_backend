
const Gemstone = require("../../models/adminModel/gemsstone.model");

class GemstoneController {

    // CREATE GEMSTONE
    static async createGemstone(req, res) {
        try {
            const {
                name,
                slug,
                hindiName,
                planet,
                category,
                description,
                benefits,
                weight,
                metal,
                suitableFor,
                image,
                gallery,
                price,
                wearingFinger,
                wearingDay,
                wearingMantra,
                status
            } = req.body;

            const gemstone = await Gemstone.create({
                name,
                slug: slug || name.toLowerCase().trim().replace(/\s+/g, "-"),
                hindiName,
                planet,
                category,
                description,
                benefits,
                weight,
                metal,
                suitableFor,
                image,
                gallery,
                price,
                wearingFinger,
                wearingDay,
                wearingMantra,
                status: status || "active"
            });

            return res.status(201).json({
                success: true,
                message: "Gemstone created successfully",
                data: gemstone
            });

        } catch (error) {
            return res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }


    // GET ALL GEMSTONES
    static async getAllGemstones(req, res) {
        try {
            const {
                page = 1,
                limit = 10,
                search,
                planet,
                category,
                status
            } = req.query;

            const filter = {
                isDeleted: false
            };

            if (search) {
                filter.$or = [
                    { name: { $regex: search, $options: "i" } },
                    { hindiName: { $regex: search, $options: "i" } }
                ];
            }

            if (planet) filter.planet = planet;
            if (category) filter.category = category;
            if (status) filter.status = status;

            const pageNumber = Math.max(1, Number(page) || 1);
            const limitNumber = Math.min(100, Math.max(1, Number(limit) || 10));

            const total = await Gemstone.countDocuments(filter);

            const gemstones = await Gemstone.find(filter)
                .sort({ createdAt: -1 })
                .skip((pageNumber - 1) * limitNumber)
                .limit(limitNumber);

            return res.status(200).json({
                success: true,
                message: "Gemstones fetched successfully",
                data: gemstones,
                pagination: {
                    total,
                    page: pageNumber,
                    limit: limitNumber,
                    totalPages: Math.ceil(total / limitNumber)
                }
            });

        } catch (error) {
            return res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }


    // GET SINGLE GEMSTONE
    static async getGemstoneById(req, res) {
        try {
            const gemstone = await Gemstone.findOne({
                _id: req.params.id,
                isDeleted: false
            });

            if (!gemstone) {
                return res.status(404).json({
                    success: false,
                    message: "Gemstone not found"
                });
            }

            return res.status(200).json({
                success: true,
                message: "Gemstone fetched successfully",
                data: gemstone
            });

        } catch (error) {
            return res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }


    // UPDATE GEMSTONE
    static async updateGemstone(req, res) {
        try {
            const gemstone = await Gemstone.findOneAndUpdate(
                {
                    _id: req.params.id,
                    isDeleted: false
                },
                req.body,
                {
                    new: true,
                    runValidators: true
                }
            );

            if (!gemstone) {
                return res.status(404).json({
                    success: false,
                    message: "Gemstone not found"
                });
            }

            return res.status(200).json({
                success: true,
                message: "Gemstone updated successfully",
                data: gemstone
            });

        } catch (error) {
            return res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }


    // DELETE GEMSTONE (SOFT DELETE)
    static async deleteGemstone(req, res) {
        try {
            const gemstone = await Gemstone.findOneAndUpdate(
                {
                    _id: req.params.id,
                    isDeleted: false
                },
                {
                    isDeleted: true
                },
                {
                    new: true
                }
            );

            if (!gemstone) {
                return res.status(404).json({
                    success: false,
                    message: "Gemstone not found"
                });
            }

            return res.status(200).json({
                success: true,
                message: "Gemstone deleted successfully"
            });

        } catch (error) {
            return res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }


    // CHANGE GEMSTONE STATUS
    static async updateGemstoneStatus(req, res) {
        try {
            const { status } = req.body;

            const gemstone = await Gemstone.findOneAndUpdate(
                {
                    _id: req.params.id,
                    isDeleted: false
                },
                {
                    status
                },
                {
                    new: true,
                    runValidators: true
                }
            );

            if (!gemstone) {
                return res.status(404).json({
                    success: false,
                    message: "Gemstone not found"
                });
            }

            return res.status(200).json({
                success: true,
                message: "Gemstone status updated successfully",
                data: gemstone
            });

        } catch (error) {
            return res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }

}

module.exports = GemstoneController;
