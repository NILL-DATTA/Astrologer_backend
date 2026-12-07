const jwt = require("jsonwebtoken");
const { apiError } = require("../utils/apiResponse");

const verifyAccessToken = (req, res, next) => {
    console.log("🔥 AUTH MIDDLEWARE HIT");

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

        console.log("DECODED JWT:", decoded);

        req.user = decoded;

        console.log("USER ASSIGNED:", req.user);

        next();

    } catch (error) {
        console.log("JWT ERROR:", error.message);
        return apiError(res, 401, "Authentication failed");
    }
};

module.exports = verifyAccessToken;