
const express = require("express");
const router = express.Router();

const UserGemstoneController = require("../controllers/astrology/gemstone.controller");

const Validation = require("../validations");
const GemstoneValidation = require("../validations/gemStone.validation");


router.get(
    "/",
    Validation.validate(
        GemstoneValidation.getGemstones,
        "query"
    ),
    UserGemstoneController.getGemstones
);

router.get(
    "/:id",
    Validation.validate(
        GemstoneValidation.getGemstoneById,
        "params"
    ),
    UserGemstoneController.getGemstoneDetails
);





module.exports = router;
