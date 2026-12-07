
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const compression = require("compression");
const swaggerUi = require("swagger-ui-express");

const swaggerSpec = require("./config/swagger.config");
const routes = require("./routes/index");

const app = express();

// Security
app.use(helmet());

// Compression
app.use(compression());

// CORS
app.use(
    cors({
        origin: [
            "http://localhost:5000",
            "http://localhost:3000",
            "http://localhost:3001",
            "http://localhost:5173",
            "http://localhost:5174",
        ],
        methods: ["POST", "GET", "PUT", "DELETE", "PATCH"],
        credentials: true,
    })
);

// Body Parser
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// API Routes
app.use("/", routes);

// Swagger Documentation
app.use(
    "/api-docs",
    swaggerUi.serve,
    swaggerUi.setup(swaggerSpec)
);

// 404 Handler
app.use((req, res) => {
    return res.status(404).json({
        status: false,
        message: "Route not found",
        path: req.originalUrl,
    });
});

app.use((err, req, res, next) => {
    console.error("Server Error:", err);

    return res.status(err.status || 500).json({
        status: false,
        message: err.message || "Internal Server Error",
    });
});

module.exports = app;
