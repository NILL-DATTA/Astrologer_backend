
const apiSuccess = (res, message, data = null, statusCode = 200) => {
    return res.status(statusCode).json({
        success: true,
        message,
        data,
    });
};

const apiError = (res, statusCode, message, error = null) => {
    const body = { success: false, message };
    if (error) body.error = error;
    return res.status(statusCode).json(body);
};

module.exports = { apiSuccess, apiError };
