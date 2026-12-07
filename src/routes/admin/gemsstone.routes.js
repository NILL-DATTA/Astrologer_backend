
const express = require("express");
const router = express.Router();

const GemstoneValidation = require("../../validations/gemStone.validation");
const GemstoneController = require("../../controllers/admin/gemstone.controller");
const Validation = require("../../validations");

// CREATE GEMSTONE
router.post(
    "/gemstones/create",
    Validation.validate(GemstoneValidation.createGemstone),
    GemstoneController.createGemstone
);

// GET ALL GEMSTONES
router.get(
    "/gemstones/all",
    GemstoneController.getAllGemstones
);

// GET SINGLE GEMSTONE
router.get(
    "/gemstones/:id",
    GemstoneController.getGemstoneById
);

// UPDATE GEMSTONE
router.put(
    "/gemstones/:id",
    Validation.validate(GemstoneValidation.updateGemstone),
    GemstoneController.updateGemstone
);

// DELETE GEMSTONE
router.delete(
    "/gemstones/:id",
    GemstoneController.deleteGemstone
);

// UPDATE STATUS
router.patch(
    "/gemstones/:id/status",
    Validation.validate(GemstoneValidation.updateStatus),
    GemstoneController.updateGemstoneStatus
);

module.exports = router;
