const jwt = require("jsonwebtoken");
const { apiError } = require("../utils/apiResponse");

const verifyAccessToken = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return apiError(res, 401, "Access token is required");
        }

        const token = authHeader.split(" ")[1];

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        req.user = decoded;

        next();

    } catch (error) {
        if (error.name === "TokenExpiredError") {
            return apiError(res, 401, "Access token expired");
        }

        if (error.name === "JsonWebTokenError") {
            return apiError(res, 401, "Invalid access token");
        }

        return apiError(res, 500, "Authentication failed");
    }
};

module.exports = verifyAccessToken;