const swaggerJsDoc = require("swagger-jsdoc");

const options = {
    definition: {
        openapi: "3.0.0",
        info: {
            title: "Astro API",
            version: "1.0.0",
            description: "Astrology / Kundli / Dasha API Documentation",
        },
        servers: [
            {
                url: "http://localhost:5000",
            },
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: "http",
                    scheme: "bearer",
                    bearerFormat: "JWT",
                },
            },
        },
    },
    apis: [
        "./src/routes/auth.routes.js",
        "./src/routes/astrology.routes.js",
        "./src/routes/index.js",
    ],
};

const swaggerSpec = swaggerJsDoc(options);

module.exports = swaggerSpec;
