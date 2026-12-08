const Gemstone = require("../../models/adminModel/gemsstone.model");
const CloudinaryService = require("../../services/CloudinaryService");

class GemstoneController {

    static async createGemstone(req, res) {
        const uploadedImages = [];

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
                price,
                wearingFinger,
                wearingDay,
                wearingMantra,
                status
            } = req.body;

            if (!name) {
                return res.status(400).json({
                    success: false,
                    message: "Gemstone name is required"
                });
            }

            let image = {
                url: "",
                public_id: ""
            };

            let gallery = [];

            if (req.files?.image?.[0]) {
                image = await CloudinaryService.uploadImage(
                    req.files.image[0].buffer
                );

                uploadedImages.push(image);
            }

            if (req.files?.gallery?.length) {
                gallery = await Promise.all(
                    req.files.gallery.map(file =>
                        CloudinaryService.uploadImage(file.buffer)
                    )
                );

                uploadedImages.push(...gallery);
            }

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

            await Promise.allSettled(
                uploadedImages.map(item =>
                    CloudinaryService.deleteImage(item.public_id)
                )
            );

            return res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }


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


    static async updateGemstone(req, res) {
        const uploadedImages = [];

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

            const allowedFields = [
                "name",
                "slug",
                "hindiName",
                "planet",
                "category",
                "description",
                "benefits",
                "weight",
                "metal",
                "suitableFor",
                "price",
                "wearingFinger",
                "wearingDay",
                "wearingMantra",
                "status"
            ];

            allowedFields.forEach(field => {
                if (req.body[field] !== undefined) {
                    gemstone[field] = req.body[field];
                }
            });

            if (req.files?.image?.[0]) {
                const newImage = await CloudinaryService.uploadImage(
                    req.files.image[0].buffer
                );

                uploadedImages.push(newImage);

                const oldPublicId = gemstone.image?.public_id;

                gemstone.image = newImage;

                await gemstone.save();

                if (oldPublicId) {
                    await CloudinaryService.deleteImage(oldPublicId);
                }

                return res.status(200).json({
                    success: true,
                    message: "Gemstone updated successfully",
                    data: gemstone
                });
            }

            if (req.files?.gallery?.length) {
                const newGallery = await Promise.all(
                    req.files.gallery.map(file =>
                        CloudinaryService.uploadImage(file.buffer)
                    )
                );

                uploadedImages.push(...newGallery);

                gemstone.gallery.push(...newGallery);
            }

            await gemstone.save();

            return res.status(200).json({
                success: true,
                message: "Gemstone updated successfully",
                data: gemstone
            });

        } catch (error) {

            await Promise.allSettled(
                uploadedImages.map(item =>
                    CloudinaryService.deleteImage(item.public_id)
                )
            );

            return res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }



    static async deleteMainImage(req, res) {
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

            const publicId = gemstone.image?.public_id;

            if (!publicId) {
                return res.status(404).json({
                    success: false,
                    message: "Main image not found"
                });
            }

            gemstone.image = {
                url: "",
                public_id: ""
            };

            await gemstone.save();

            await CloudinaryService.deleteImage(publicId);

            return res.status(200).json({
                success: true,
                message: "Main image deleted successfully"
            });

        } catch (error) {
            return res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }


    static async deleteGalleryImage(req, res) {
        try {
            const { id, imageId } = req.params;

            const gemstone = await Gemstone.findOne({
                _id: id,
                isDeleted: false
            });

            if (!gemstone) {
                return res.status(404).json({
                    success: false,
                    message: "Gemstone not found"
                });
            }

            const image = gemstone.gallery.id(imageId);

            if (!image) {
                return res.status(404).json({
                    success: false,
                    message: "Gallery image not found"
                });
            }

            const publicId = image.public_id;

            gemstone.gallery.pull(imageId);

            await gemstone.save();

            await CloudinaryService.deleteImage(publicId);

            return res.status(200).json({
                success: true,
                message: "Gallery image deleted successfully",
                data: gemstone
            });

        } catch (error) {
            return res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }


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


    static async updateGemstoneStatus(req, res) {
        try {
            const { status } = req.body;

            const gemstone = await Gemstone.findOneAndUpdate(
                {
                    _id: req.params.id,
                    isDeleted: false
                },
                { status },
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