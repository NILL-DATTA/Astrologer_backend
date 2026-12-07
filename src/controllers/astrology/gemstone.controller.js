
const asyncHandler = require("../../utils/asyncHandler");
const Gemstone = require("../../models/adminModel/gemsstone.model");

class UserGemstoneController {

    static getGemstones = asyncHandler(async (req, res) => {
        const {
            page,
            limit,
            search,
            category,
            planet,
            sortBy,
            order
        } = req.validated.query;

        const skip = (page - 1) * limit;

        const match = {
            status: "active",
            isDeleted: false
        };

        if (search) {
            const escapedSearch = search.replace(
                /[.*+?^${}()|[\]\\]/g,
                "\\$&"
            );

            match.$or = [
                { name: { $regex: escapedSearch, $options: "i" } },
                { hindiName: { $regex: escapedSearch, $options: "i" } },
                { slug: { $regex: escapedSearch, $options: "i" } },
                { planet: { $regex: escapedSearch, $options: "i" } },
                { category: { $regex: escapedSearch, $options: "i" } }
            ];
        }

        if (category) {
            match.category = {
                $regex: category.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
                $options: "i"
            };
        }

        if (planet) {
            match.planet = {
                $regex: planet.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
                $options: "i"
            };
        }

        const sortOrder = order === "asc" ? 1 : -1;

        const pipeline = [
            { $match: match },

            {
                $facet: {
                    data: [
                        {
                            $sort: {
                                [sortBy]: sortOrder,
                                _id: 1
                            }
                        },
                        { $skip: skip },
                        { $limit: limit },
                        {
                            $project: {
                                name: 1,
                                slug: 1,
                                hindiName: 1,
                                planet: 1,
                                category: 1,
                                description: 1,
                                benefits: 1,
                                weight: 1,
                                metal: 1,
                                suitableFor: 1,
                                image: 1,
                                gallery: 1,
                                price: 1,
                                wearingFinger: 1,
                                wearingDay: 1,
                                wearingMantra: 1
                            }
                        }
                    ],

                    totalCount: [
                        { $count: "total" }
                    ]
                }
            }
        ];

        const [result] = await Gemstone.aggregate(pipeline);

        const gemstones = result.data;
        const total = result.totalCount[0]?.total || 0;

        return res.status(200).json({
            success: true,
            message: "Gemstones fetched successfully",
            data: gemstones,
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
                hasNextPage: page * limit < total,
                hasPrevPage: page > 1
            }
        });
    });

    static getGemstoneDetails = asyncHandler(async (req, res) => {
        const { id } = req.validated.params;

        const gemstone = await Gemstone.findOne({
            _id: id,
            status: "active",
            isDeleted: false
        }).select("-__v");

        if (!gemstone) {
            return res.status(404).json({
                success: false,
                message: "Gemstone not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Gemstone details fetched successfully",
            data: gemstone
        });
    });
}

module.exports = UserGemstoneController;
