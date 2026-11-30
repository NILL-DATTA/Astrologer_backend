const express = require("express");
const authChecker= require("../middlewares/auth.middleware")
const router = express.Router();

const astrologyController = require("../controllers/astrology/astrology.controller");
const kundaliController = require("../controllers/kundali/kundali.controller");
const dashaController = require("../controllers/kundali/dasha.controller");

const authMiddleware = require("../middlewares/auth.middleware");

// Apply authentication middleware once
router.use(authMiddleware);


// ===============================
// Birth Details
// ===============================

router.post(
    "/birth-details",authChecker,
    astrologyController.saveBirthDetails
);

router.get(
    "/birth-details",authChecker,
    astrologyController.getBirthDetails
);


// ===============================
// Kundli
// ===============================

router.get(
    "/kundli",authChecker,
    kundaliController.generateKundli
);

router.get(
    "/planets",authChecker,
    kundaliController.getPlanetPositions
);

router.get(
    "/houses",authChecker,
    kundaliController.getHouseDetails
);

router.get(
    "/lagna",authChecker,
    kundaliController.getLagnaDetails
);

router.get(
    "/rashi",authChecker,
    kundaliController.getRashiDetails
);

router.get(
    "/nakshatra",authChecker,
    kundaliController.getNakshatraDetails
);

router.get(
    "/planet-strength",authChecker,
    kundaliController.getPlanetaryStrength
);

router.get(
    "/aspects",authChecker,
    kundaliController.getPlanetaryAspects
);

router.get(
    "/yogas",authChecker,
    kundaliController.getYogas
);

router.get(
    "/doshas",authChecker,
    kundaliController.getDoshas
);

router.get(
    "/chart",authChecker,
    kundaliController.getChartData
);


// ===============================
// Dasha
// ===============================

router.get(
    "/dasha/summary",authChecker,
    dashaController.getDashaSummary
);

router.get(
    "/dasha/antardasha",authChecker,
    dashaController.getAntardasha
);

router.get(
    "/dasha/pratyantardasha",authChecker,
    dashaController.getPratyantardasha
);

router.get(
    "/dasha/full",authChecker,
    dashaController.getFullDasha
);


module.exports = router;