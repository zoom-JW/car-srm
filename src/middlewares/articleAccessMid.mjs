const READ_ROLES = new Set(['admin', 'editor', 'author', 'user', 'reader']);
const WRITE_ROLES = new Set(['admin', 'editor', 'author']);


export const checkArticleAccess = (req, res, next) => {
    const rawRole = req.headers['x-user-role'] ?? req.user?.role ?? req.session?.role;
    const role = typeof rawRole === 'string' ? rawRole.trim().toLowerCase() : '';

    const allowedRoles = req.method === 'GET' ? READ_ROLES : WRITE_ROLES;

    if (!role || !allowedRoles.has(role)) {
        return res
            .status(403)
            .type('text/plain')
            .send('Forbidden: insufficient permissions to access articles');
    }

    next();
};
