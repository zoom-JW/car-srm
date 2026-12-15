const ensurePassportAuthenticated = (req, res, next) => {
    if (req.isAuthenticated && req.isAuthenticated() && req.user) {
        return next();
    }

    if (req.headers.accept?.includes('text/html') && req.method === 'GET') {
        return res.redirect('/passport/login');
    }

    return res.status(401).json({
        message: 'Unauthorized: valid Passport session required'
    });
};

export { ensurePassportAuthenticated };