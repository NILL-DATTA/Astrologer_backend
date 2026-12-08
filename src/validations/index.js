class Validation {
    static validate(schema, source = "body") {
        return (req, res, next) => {
            const { error, value } = schema.validate(req[source], {
                abortEarly: false,
                stripUnknown: true,
            });

            if (error) {
                return res.status(400).json({
                    success: false,
                    errors: error.details.map(err => ({
                        field: err.path.join("."),
                        message: err.message,
                    })),
                });
            }

            req.validated = req.validated || {};
            req.validated[source] = value;

            if (source === "body") {
                req.body = value;
            }

            next();
        };
    }
}

module.exports = Validation;