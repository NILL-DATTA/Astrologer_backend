const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const compression = require("compression");
const swaggerUi = require("swagger-ui-express");

const swaggerSpec = require("./config/swagger.config");

const app = express();

// Security headers — "helmet" was already a dependency but was never
// actually wired up in the old app.js.
app.use(helmet());

// Gzip/deflate every JSON response. The dasha endpoints especially
// benefit from this on top of the lazy-loading split in the routes.
app.use(compression());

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

app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.use(require("./routes/index"));

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

module.exports = app;
