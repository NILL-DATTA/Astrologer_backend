const {
    getUserDasha,
    filterAntardasha,
    filterPratyantardasha,
} = require("../../services/dasha.service");

const asyncHandler = require("../../utils/asyncHandler");
const { apiSuccess, apiError } = require("../../utils/apiResponse");

class DashaController {
    static getDashaSummary = asyncHandler(async (req, res) => {
        const dasha = await getUserDasha(req.user.id);

        return apiSuccess(res, "Dasha summary fetched successfully", {
            currentMahadasha: dasha.currentMahadasha,
            currentAntardasha: dasha.currentAntardasha,
            currentPratyantardasha: dasha.currentPratyantardasha,
            mahadasha: dasha.mahadasha,
        });
    });

    static getAntardasha = asyncHandler(async (req, res) => {
        const { mahadasha } = req.query;

        if (!mahadasha) {
            return apiError(
                res,
                400,
                "Query param 'mahadasha' is required"
            );
        }

        const dasha = await getUserDasha(req.user.id);

        const data = filterAntardasha(
            dasha,
            mahadasha
        );

        if (data.length === 0) {
            return apiError(
                res,
                404,
                `No antardasha found for mahadasha: ${mahadasha}`
            );
        }

        return apiSuccess(
            res,
            `Antardasha fetched for ${mahadasha}`,
            data
        );
    });

    static getPratyantardasha = asyncHandler(async (req, res) => {
        const { mahadasha, antardasha } = req.query;

        if (!mahadasha || !antardasha) {
            return apiError(
                res,
                400,
                "Query params 'mahadasha' and 'antardasha' are required"
            );
        }

        const dasha = await getUserDasha(req.user.id);

        const data = filterPratyantardasha(
            dasha,
            mahadasha,
            antardasha
        );

        if (data.length === 0) {
            return apiError(
                res,
                404,
                `No pratyantardasha found for ${mahadasha} > ${antardasha}`
            );
        }

        return apiSuccess(
            res,
            `Pratyantardasha fetched for ${mahadasha} > ${antardasha}`,
            data
        );
    });

    static getFullDasha = asyncHandler(async (req, res) => {
        const dasha = await getUserDasha(req.user.id);

        return apiSuccess(
            res,
            "Full dasha fetched successfully",
            dasha
        );
    });
}

module.exports = DashaController;












