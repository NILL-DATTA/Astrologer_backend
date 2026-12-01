
const User = require("../models/user.model");


class RoleMiddleware {
  static validateRole = async (req, res, next) => {
        try {
            const { email } = req.body;

            const allowedRoles = ["admin", "user"];

            const user = await User.findOne({ email });

            if (!user) {
                return res.status(401).json({
                    status: false,
                    message: "Invalid email or password",
                });
            }

            if (!allowedRoles.includes(user.role)) {
                return res.status(403).json({
                    status: false,
                    message: "Invalid user role",
                });
            }

            req.userRole = user.role;

            next();

        } catch (error) {
            return res.status(500).json({
                status: false,
                message: error.message,
            });
        }
    };


}

module.exports = RoleMiddleware;




