

const KNOWN_ERRORS = {
    MISSING_TIMEZONE: {
        status: 400,
        message:
            "Your saved birth details are missing a timezone. Please update your birth details before generating a Kundli.",
    },
    NAKSHATRA_MISSING: {
        status: 500,
        message: "Moon Nakshatra could not be calculated",
    },
    PROFILE_NOT_FOUND: {
        status: 404,
        message: "Please save your birth details first",
    },
};

const asyncHandler = (fn) => (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch((error) => {
        console.error(`[${req.method} ${req.originalUrl}]`, error.message);

        const known = KNOWN_ERRORS[error.message];

        if (known) {
            return res.status(known.status).json({
                success: false,
                message: known.message,
            });
        }

        return res.status(500).json({
            success: false,
            message: "Something went wrong",
            error: error.message,
        });
    });
};

module.exports = asyncHandler;
