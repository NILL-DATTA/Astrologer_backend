const express = require("express");
const verifyAccessToken = require("../middlewares/verify.middleware")
const router = express.Router();

const astrologyController = require("../controllers/astrology/astrology.controller");
const kundaliController = require("../controllers/kundali/kundali.controller");
const dashaController = require("../controllers/kundali/dasha.controller");




// ===============================
// Birth Details
// ===============================

router.post(
    "/birth-details", verifyAccessToken,
    astrologyController.saveBirthDetails
);

router.get(
    "/birth-details", verifyAccessToken,
    astrologyController.getBirthDetails
);


// ===============================
// Kundli
// ===============================

router.get(
    "/kundli", verifyAccessToken,
    kundaliController.generateKundli
);

router.get(
    "/planets", verifyAccessToken,
    kundaliController.getPlanetPositions
);

router.get(
    "/houses", verifyAccessToken,
    kundaliController.getHouseDetails
);

router.get(
    "/lagna", verifyAccessToken,
    kundaliController.getLagnaDetails
);

router.get(
    "/rashi", verifyAccessToken,
    kundaliController.getRashiDetails
);

router.get(
    "/nakshatra", verifyAccessToken,
    kundaliController.getNakshatraDetails
);

router.get(
    "/planet-strength", verifyAccessToken,
    kundaliController.getPlanetaryStrength
);

router.get(
    "/aspects", verifyAccessToken,
    kundaliController.getPlanetaryAspects
);

router.get(
    "/yogas", verifyAccessToken,
    kundaliController.getYogas
);

router.get(
    "/doshas", verifyAccessToken,
    kundaliController.getDoshas
);

router.get(
    "/chart", verifyAccessToken,
    kundaliController.getChartData
);


// ===============================
// Dasha
// ===============================

router.get(
    "/dasha/summary", verifyAccessToken,
    dashaController.getDashaSummary
);

router.get(
    "/dasha/antardasha", verifyAccessToken,
    dashaController.getAntardasha
);

router.get(
    "/dasha/pratyantardasha", verifyAccessToken,
    dashaController.getPratyantardasha
);

router.get(
    "/dasha/full", verifyAccessToken,
    dashaController.getFullDasha
);


module.exports = router;