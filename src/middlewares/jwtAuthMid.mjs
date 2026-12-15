import jwt from 'jsonwebtoken';

const isProduction = process.env.NODE_ENV === 'production';
if (isProduction && !process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET environment variable is required in production');
}

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';

const extractToken = (req) => {
    if (req.cookies?.token) {
        return req.cookies.token;
    }

    const authHeader = req.headers['authorization'];
    if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
        return authHeader.slice(7).trim();
    }

    return null;
};

const verifyJwtCookie = (req, res, next) => {
    const token = extractToken(req);

    if (!token) {
        if (req.headers.accept?.includes('text/html') && req.method === 'GET') {
            return res.redirect('/auth/login');
        }
        return res.status(401).json({ message: 'Unauthorized: token is missing' });
    }

    try {
        const payload = jwt.verify(token, JWT_SECRET);
        req.user = payload;
        return next();
    } catch (err) {
        res.clearCookie('token');
        if (req.headers.accept?.includes('text/html') && req.method === 'GET') {
            return res.redirect('/auth/login');
        }
        return res.status(401).json({ message: 'Unauthorized: invalid or expired token' });
    }
};

export { verifyJwtCookie, JWT_SECRET };