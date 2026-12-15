export const authenticateUser = (req, res, next) => {
    const authHeader = req.headers['authorization'];

    if (!authHeader || !authHeader.trim()) {
        return res
            .status(401)
            .type('text/plain')
            .send('Unauthorized: missing Authorization header');
    }

    next();
};