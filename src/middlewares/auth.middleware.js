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
            const { email, role } = req.body;

            const allowedRoles = ["admin", "user"];

            if (!role || !allowedRoles.includes(role)) {
                return res.status(400).json({
                    status: false,
                    message: "Invalid login role",
                });
            }

            const user = await User.findOne({ email });

            if (!user || user.role !== role) {
                return res.status(403).json({
                    status: false,
                    message: "You are not authorized to login with this role",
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
}

module.exports = RoleMiddleware;




