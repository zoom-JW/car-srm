export const logRequests = (req, res, next) => {
    const timestamp = new Date().toISOString();
    if (req.session) {
        req.session.views = (req.session.views || 0) + 1;
    }
    console.log(`[${timestamp}] ${req.method} ${req.originalUrl}`);
    next();
};