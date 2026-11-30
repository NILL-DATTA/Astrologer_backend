const express = require("express");

const router = express.Router();

const AuthController = require("../controllers/auth/auth.controller");
const Validation = require("../validations/index");
const AuthValidation = require("../validations/auth.validation");
const RoleMiddleware = require("../middlewares/auth.middleware");

/**
 * @swagger
 * /auth/register:
 *   post:
 *     summary: Register a new user
 *     tags:
 *       - Authentication
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *               - phone
 *               - password
 *             properties:
 *               name:
 *                 type: string
 *                 example: Tanmay
 *               email:
 *                 type: string
 *                 format: email
 *                 example: user@example.com
 *               phone:
 *                 type: string
 *                 example: "9876543210"
 *               password:
 *                 type: string
 *                 format: password
 *                 example: password123
 *     responses:
 *       200:
 *         description: User registered successfully
 *       400:
 *         description: Invalid input
 *       500:
 *         description: Internal server error
 */
router.post(
    "/register",
    Validation.validate(AuthValidation.signup),
    AuthController.registerUser
);

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: User login
 *     description: Authenticate a user using email and password.
 *     tags:
 *       - Authentication
 *
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: user@example.com
 *               password:
 *                 type: string
 *                 format: password
 *                 example: password123
 *
 *     responses:
 *       200:
 *         description: User logged in successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Login successful
 *                 data:
 *                   type: object
 *                   properties:
 *                     accessToken:
 *                       type: string
 *                       example: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 *                     refreshToken:
 *                       type: string
 *                       example: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 *
 *       400:
 *         description: Invalid email or password
 *
 *       401:
 *         description: Unauthorized or invalid credentials
 *
 *       403:
 *         description: User account is not verified
 *
 *       500:
 *         description: Internal server error
 */
router.post(
    "/login",
    Validation.validate(AuthValidation.login),
    RoleMiddleware.validateRole,
    AuthController.loginUser
);
router.get("/verify-email/:token", AuthController.verifyEmail);
router.get("/test", (req, res) => {
    return res.status(200).json({
        status: true,
        message: "Auth route working"
    });
});

module.exports = router;
