const AstrologyProfile = require("../../models/astrologyProfile.model");
const { invalidateUserKundli } = require("../../services/kundliCache.service");
const asyncHandler = require("../../utils/asyncHandler");
const { apiSuccess, apiError } = require("../../utils/apiResponse");

class AstrologyController {
    static saveBirthDetails = asyncHandler(async (req, res) => {
        const userId = req.user.id;
        const {
            dateOfBirth,
            timeOfBirth,
            city,
            state,
            country,
            latitude,
            longitude,
            timezone,
            gender,
        } = req.body;

        if (
            !dateOfBirth ||
            !timeOfBirth ||
            !city ||
            !state ||
            !country ||
            latitude === undefined ||
            longitude === undefined ||
            timezone === undefined ||
            timezone === null
        ) {
            return apiError(
                res,
                400,
                "All birth details are required including timezone"
            );
        }

        const lat = Number(latitude);
        const lon = Number(longitude);
        const tz = Number(timezone);

        if (Number.isNaN(lat)) {
            return apiError(res, 400, "Invalid latitude");
        }

        if (Number.isNaN(lon)) {
            return apiError(res, 400, "Invalid longitude");
        }

        if (Number.isNaN(tz)) {
            return apiError(res, 400, "Invalid timezone");
        }

        let profile = await AstrologyProfile.findOne({
            user: userId,
        });

        // Existing profile -> Update
        if (profile) {
            profile.dateOfBirth = dateOfBirth;
            profile.timeOfBirth = timeOfBirth;
            profile.timezone = tz;

            profile.birthPlace = {
                city,
                state,
                country,
                latitude: lat,
                longitude: lon,
            };

            profile.gender = gender;

            await profile.save();

            // Birth details changed,
            // so previously cached kundli/dasha becomes stale.
            await invalidateUserKundli(userId);

            return apiSuccess(
                res,
                "Birth details updated successfully",
                profile
            );
        }

        // No profile -> Create
        profile = await AstrologyProfile.create({
            user: userId,
            dateOfBirth,
            timeOfBirth,
            timezone: tz,
            birthPlace: {
                city,
                state,
                country,
                latitude: lat,
                longitude: lon,
            },
            gender,
        });

        return apiSuccess(
            res,
            "Birth details saved successfully",
            profile,
            201
        );
    });

    static getBirthDetails = asyncHandler(async (req, res) => {
        const userId = req.user.id;

        const profile = await AstrologyProfile.findOne({
            user: userId,
        }).populate("user", "name email");

        if (!profile) {
            return apiError(res, 404, "Birth details not found");
        }

        return apiSuccess(
            res,
            "Birth details fetched successfully",
            profile
        );
    });
}

module.exports = AstrologyController;