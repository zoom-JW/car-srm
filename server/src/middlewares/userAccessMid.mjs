const requireAdmin = (req, res, next) => {
    if (req.user?.role !== 'admin') {
        return res
            .status(403)
            .type('text/plain')
            .send('Forbidden: admin role required');
    }

    next();
};

const requireAdminOrSelf = (req, res, next) => {
    const targetId = req.params.userId ?? req.params.userID ?? req.params.id;
    const isAdmin = req.user?.role === 'admin';
    const isSelf = req.user?.id !== undefined && String(req.user.id) === String(targetId);

    if (!isAdmin && !isSelf) {
        return res
            .status(403)
            .type('text/plain')
            .send('Forbidden: insufficient permissions to modify this user');
    }

    next();
};

export { requireAdmin, requireAdminOrSelf };
