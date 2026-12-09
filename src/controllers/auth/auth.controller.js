const bcrypt = require("bcrypt");
const crypto = require("crypto");
const jwt = require("jsonwebtoken");

const User = require("../../models/user.model");
const transporter = require("../../config/email.config");
const asyncHandler = require("../../utils/asyncHandler");
const { apiSuccess, apiError } = require("../../utils/apiResponse");

class AuthController {
    static registerUser = asyncHandler(async (req, res) => {
        const { name, email, phone, password } = req.body;

        const existingUser = await User.findOne({
            $or: [{ email }, { phone }],
        });

        if (existingUser) {
            if (existingUser.email === email) {
                return apiError(res, 400, "Email already registered");
            }

            if (existingUser.phone === phone) {
                return apiError(res, 400, "Phone number already registered");
            }
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const verificationToken = crypto.randomBytes(32).toString("hex");

        const verificationTokenExpires = new Date(
            Date.now() + 24 * 60 * 60 * 1000
        );

        const user = await User.create({
            name,
            email,
            phone,
            password: hashedPassword,
            isVerified: false,
            verificationToken,
            verificationTokenExpires,
        });



        const verificationLink =
            `${process.env.BACKEND_URL}/auth/verify-email/${verificationToken}`;

        await transporter.sendMail({
            from: `"Your App" <${process.env.SMTP_EMAIL}>`,
            to: email,
            subject: "Verify your email",
            html: `
            <h2>Welcome ${name}!</h2>
            <p>Please verify your email address.</p>
            <a href="${verificationLink}">Verify Email</a>
            <p>This link will expire in 24 hours.</p>
        `,
        });

        return apiSuccess(
            res,
            "Registration successful. Use the verification link to verify your account.",
            { verificationLink },
            201
        );
    });


    static loginUser = asyncHandler(async (req, res) => {
        const { email, password } = req.body;

        if (!email || !password) {
            return apiError(res, 400, "Email and password are required");
        }

        const user = await User.findOne({
            email: email.toLowerCase().trim(),
        });

        if (!user) {
            return apiError(res, 401, "Invalid email or password");
        }

        if (!user.isVerified) {
            return apiError(res, 403, "Please verify your email first");
        }

        const isPasswordMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordMatch) {
            return apiError(res, 401, "Invalid email or password");
        }

        const allowedRoles = ["admin", "user", "astrologer"];

        if (!allowedRoles.includes(user.role)) {
            return apiError(res, 403, "Invalid user role");
        }

        const accessToken = jwt.sign(
            {
                id: user._id.toString(),
                email: user.email,
                role: user.role,
            },
            process.env.JWT_SECRET,
            {
                expiresIn: process.env.ACCESS_TOKEN_EXPIRES_IN || "50m",
            }
        );

        const refreshToken = jwt.sign(
            {
                id: user._id.toString(),
            },
            process.env.REFRESH_TOKEN_SECRET,
            {
                expiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN || "7d",
            }
        );

        // IMPORTANT: Save refresh token in database
        user.refreshToken = refreshToken;
        await user.save();

        return apiSuccess(res, "Login successful", {
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                role: user.role,
                isVerified: user.isVerified,
            },
            accessToken,
            refreshToken,
        });
    });


    static verifyEmail = asyncHandler(async (req, res) => {
        const { token } = req.params;

        console.log("Received Token:", token);

        const user = await User.findOne({
            verificationToken: token,
        });

        if (!user) {
            return res.status(400).json({
                success: false,
                message: "Token not found in database",
            });
        }

        console.log("DB Token:", user.verificationToken);
        console.log("DB Expiry:", user.verificationTokenExpires);
        console.log("Current Time:", new Date());

        if (
            !user.verificationTokenExpires ||
            user.verificationTokenExpires <= new Date()
        ) {
            return res.status(400).json({
                success: false,
                message: "Verification token has expired",
            });
        }

        user.isVerified = true;
        user.verificationToken = null;
        user.verificationTokenExpires = null;

        await user.save();

        return res.status(200).json({
            success: true,
            message: "Email verified successfully. You can now login.",
        });
    });


    static refreshToken = asyncHandler(async (req, res) => {
        const { refreshToken } = req.body;

        console.log("Received Refresh Token:", refreshToken);

        if (!refreshToken) {
            return apiError(res, 401, "Refresh token is required");
        }

        let decoded;

        try {
            decoded = jwt.verify(
                refreshToken,
                process.env.REFRESH_TOKEN_SECRET
            );
        } catch (error) {
            return apiError(res, 401, "Invalid or expired refresh token");
        }

        const user = await User.findById(decoded.id);

        if (!user || user.refreshToken !== refreshToken) {
            return apiError(res, 401, "Invalid refresh token");
        }

        if (!user.isVerified) {
            return apiError(res, 403, "Please verify your email first");
        }

        const accessToken = jwt.sign(
            {
                id: user._id.toString(),
                email: user.email,
                role: user.role,
            },
            process.env.JWT_SECRET,
            {
                expiresIn: process.env.ACCESS_TOKEN_EXPIRES_IN || "10m",
            }
        );

        return apiSuccess(res, "Access token refreshed successfully", {
            accessToken,
        });
    });

    static guestLogin = asyncHandler(async (req, res) => {
        const guestId = crypto.randomBytes(6).toString("hex");

        const guest = await User.create({
            name: `Guest_${guestId}`,
            email: `guest_${guestId}@guest.local`,
            phone: `guest_${guestId}`, // phone unique/required hole placeholder
            role: "guest",
            isGuest: true,
            isVerified: true, // refreshToken check e pass korar jonno
            expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24h por auto delete
        });

        const accessToken = jwt.sign(
            {
                id: guest._id.toString(),
                email: guest.email,
                role: guest.role,
                isGuest: true,
            },
            process.env.JWT_SECRET,
            {
                expiresIn: process.env.GUEST_ACCESS_TOKEN_EXPIRES_IN || "2h",
            }
        );

        const refreshToken = jwt.sign(
            {
                id: guest._id.toString(),
            },
            process.env.REFRESH_TOKEN_SECRET,
            {
                expiresIn: process.env.GUEST_REFRESH_TOKEN_EXPIRES_IN || "1d",
            }
        );

        guest.refreshToken = refreshToken;
        await guest.save();

        return apiSuccess(
            res,
            "Guest login successful",
            {
                user: {
                    id: guest._id,
                    name: guest.name,
                    role: guest.role,
                    isGuest: true,
                },
                accessToken,
                refreshToken,
            },
            201
        );
    });

    static logoutUser = asyncHandler(async (req, res) => {
        const { refreshToken } = req.body;

        if (!refreshToken) {
            return apiError(res, 400, "Refresh token is required");
        }

        const user = await User.findOne({
            refreshToken,
        });

        if (!user) {
            return apiError(res, 401, "Invalid refresh token");
        }

        user.refreshToken = null;

        await user.save();

        return apiSuccess(res, "Logout successful");
    });



}

module.exports = AuthController;