const { getUserKundli } = require("../../services/kundliCache.service");
const asyncHandler = require("../../utils/asyncHandler");
const { apiSuccess } = require("../../utils/apiResponse");

class KundaliController {
    static generateKundli = asyncHandler(async (req, res) => {
        const { profile, kundli } = await getUserKundli(req.user.id);

        return apiSuccess(res, "Kundli generated successfully", {
            birthDetails: {
                dateOfBirth: profile.dateOfBirth,
                timeOfBirth: profile.timeOfBirth,
                timezone: profile.timezone,
                birthPlace: {
                    city: profile.birthPlace.city,
                    state: profile.birthPlace.state,
                    country: profile.birthPlace.country,
                    latitude: profile.birthPlace.latitude,
                    longitude: profile.birthPlace.longitude,
                },
            },
            ...kundli,
        });
    });

    static getPlanetPositions = asyncHandler(async (req, res) => {
        const { kundli } = await getUserKundli(req.user.id);

        return apiSuccess(res, "Planet positions fetched successfully", {
            lagna: kundli.lagna,
            planets: kundli.planets,
        });
    });

    static getHouseDetails = asyncHandler(async (req, res) => {
        const { kundli } = await getUserKundli(req.user.id);

        return apiSuccess(res, "House details fetched successfully", {
            lagna: kundli.lagna,
            houses: kundli.houses,
        });
    });

    static getLagnaDetails = asyncHandler(async (req, res) => {
        const { kundli } = await getUserKundli(req.user.id);

        return apiSuccess(res, "Lagna details fetched successfully", {
            lagna: kundli.lagna,
        });
    });

    static getRashiDetails = asyncHandler(async (req, res) => {
        const { kundli } = await getUserKundli(req.user.id);

        return apiSuccess(res, "Rashi details fetched successfully", {
            rashi: kundli.rashi,
        });
    });

    static getNakshatraDetails = asyncHandler(async (req, res) => {
        const { kundli } = await getUserKundli(req.user.id);

        return apiSuccess(res, "Nakshatra details fetched successfully", {
            nakshatra: kundli.nakshatra,
        });
    });

    static getPlanetaryStrength = asyncHandler(async (req, res) => {
        const { kundli } = await getUserKundli(req.user.id);

        return apiSuccess(res, "Planetary strength fetched successfully", {
            planets: kundli.planetaryStrength,
        });
    });

    static getPlanetaryAspects = asyncHandler(async (req, res) => {
        const { kundli } = await getUserKundli(req.user.id);

        return apiSuccess(res, "Planetary aspects fetched successfully", {
            aspects: kundli.aspects || [],
        });
    });

    static getYogas = asyncHandler(async (req, res) => {
        const { kundli } = await getUserKundli(req.user.id);

        return apiSuccess(res, "Yogas fetched successfully", {
            yogas: kundli.yogas,
        });
    });

    static getDoshas = asyncHandler(async (req, res) => {
        const { kundli } = await getUserKundli(req.user.id);

        return apiSuccess(res, "Doshas fetched successfully", {
            doshas: kundli.doshas,
        });
    });

    static getChartData = asyncHandler(async (req, res) => {
        const { kundli } = await getUserKundli(req.user.id);

        return apiSuccess(res, "Kundli chart data fetched successfully", {
            lagna: kundli.lagna,
            houses: kundli.houses,
            planets: kundli.planets,
        });
    });
}

module.exports = KundaliController;