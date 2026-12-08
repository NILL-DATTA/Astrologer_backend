const express = require("express");
const router = express.Router();

const GemstoneValidation = require("../../validations/gemStone.validation");
const GemstoneController = require("../../controllers/admin/gemstone.controller");
const Validation = require("../../validations");
const MulterConfig = require("../../config/multer");

const upload = MulterConfig.upload();

router.post(
    "/gemstones/create",
    upload.fields([
        { name: "image", maxCount: 1 },
        { name: "gallery", maxCount: 10 }
    ]),
    Validation.validate(GemstoneValidation.createGemstone),
    GemstoneController.createGemstone
);

router.get(
    "/gemstones/all",
    GemstoneController.getAllGemstones
);

router.get(
    "/gemstones/:id",
    GemstoneController.getGemstoneById
);

router.put(
    "/gemstones/:id",
    upload.fields([
        { name: "image", maxCount: 1 },
        { name: "gallery", maxCount: 10 }
    ]),
    Validation.validate(GemstoneValidation.updateGemstone),
    GemstoneController.updateGemstone
);

router.delete(
    "/gemstones/:id/image",
    GemstoneController.deleteMainImage
);

router.delete(
    "/gemstones/:id/gallery/:imageId",
    GemstoneController.deleteGalleryImage
);

router.delete(
    "/gemstones/:id",
    GemstoneController.deleteGemstone
);

router.patch(
    "/gemstones/:id/status",
    Validation.validate(GemstoneValidation.updateStatus),
    GemstoneController.updateGemstoneStatus
);

module.exports = router;