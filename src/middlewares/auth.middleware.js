
const User = require("../models/user.model");

class RoleMiddleware {
  static validateRole = async (req, res, next) => {
    try {
      const { email } = req.body;

      if (!email) {
        return res.status(401).json({
          status: false,
          message: "Email is required",
        });
      }

      const user = await User.findOne({ email });

      if (!user) {
        return res.status(401).json({
          status: false,
          message: "User not found",
        });
      }

      if (user.role !== "admin") {
        return res.status(403).json({
          status: false,
          message: "Admin access only",
        });
      }

      req.userRole = user.role;
      req.user = user;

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
