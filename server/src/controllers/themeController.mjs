// src/controllers/themeController.mjs
const ALLOWED_THEMES = ['light', 'dark'];
const THEME_COOKIE_OPTIONS = {
    httpOnly: false,
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000
};

const setTheme = (req, res) => {
    const candidate = req.body?.theme ?? req.query?.theme ?? req.params?.mode;
    const theme = typeof candidate === 'string' ? candidate.trim().toLowerCase() : '';

    if (!ALLOWED_THEMES.includes(theme)) {
        return res.status(400).json({
            error: "Invalid theme. Allowed values: 'light' or 'dark'."
        });
    }

    res.cookie('theme', theme, THEME_COOKIE_OPTIONS);

    if (req.method === 'GET' && req.headers.accept?.includes('text/html')) {
        return res.redirect(req.get('Referrer') || '/');
    }

    return res.status(200).json({ theme });
};

export { setTheme };