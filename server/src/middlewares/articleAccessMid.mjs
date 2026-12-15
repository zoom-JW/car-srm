const READ_ROLES = new Set(['admin', 'editor', 'author', 'user', 'reader']);
const WRITE_ROLES = new Set(['admin', 'editor', 'author']);

/**
 * Checks role-based access permissions for article resources.
 * Reads role only from trusted server-side auth context (`req.user?.role` or `req.session?.role`).
 */
export const checkArticleAccess = (req, res, next) => {
    const rawRole = req.user?.role ?? req.session?.role;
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
