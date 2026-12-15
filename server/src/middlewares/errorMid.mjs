const notFoundHandler = (req, res, next) => {
    res
        .status(404)
        .type('text/plain')
        .send(`Route not found: ${req.method} ${req.originalUrl}`);
};

const errorHandler = (err, req, res, next) => {
    console.error('[ERROR]', err);

    if (res.headersSent) {
        return next(err);
    }

    const statusCode = err.status || err.statusCode || 500;
    const message = err.message || 'Internal Server Error';

    res.status(statusCode).type('text/plain').send(message);
};
export { errorHandler, notFoundHandler }