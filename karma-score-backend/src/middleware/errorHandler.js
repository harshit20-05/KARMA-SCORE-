// Centralized error handler. Express recognizes this as an error handler
// specifically because it has 4 parameters (err, req, res, next).
const errorHandler = (err, req, res, next) => {
    console.error(err.message);

    const statusCode = err.statusCode || 500;
    const message = process.env.NODE_ENV === 'production' && statusCode === 500
        ? 'Internal Server Error'
        : err.message;

    res.status(statusCode).json({ error: message });
};

const notFound = (req, res, next) => {
    res.status(404).json({ error: `Route ${req.originalUrl} not found` });
};

module.exports = { errorHandler, notFound };
