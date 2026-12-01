
const User = require("../models/user.model");


class RoleMiddleware {
    static authorize = (...allowedRoles) => {
        return (req, res, next) => {
            try {
                if (!req.user) {
                    return res.status(401).json({
                        status: false,
                        message: "Please login first",
                    });
                }

                if (!allowedRoles.includes(req.user.role)) {
                    return res.status(403).json({
                        status: false,
                        message: "You are not authorized to access this resource",
                    });
                }

                next();

            } catch (error) {
                return res.status(500).json({
                    status: false,
                    message: error.message,
                });
            }
        };
    };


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




