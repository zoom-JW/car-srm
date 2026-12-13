import { passport, registerPassportUser } from '../../config/passport/passportConfig.mjs';

const wantsHtml = (req) => Boolean(req.headers.accept?.includes('text/html'));

const getPassportLoginPage = (req, res) => {
    return res.status(200).render('passport/login', {
        title: 'Вход (Passport)',
        error: null
    });
};

const postPassportLogin = (req, res, next) => {
    passport.authenticate('local', (err, user, info) => {
        if (err) {
            return next(err);
        }

        if (!user) {
            const message = info?.message || 'Неверный email или пароль';
            if (wantsHtml(req)) {
                return res.status(401).render('passport/login', {
                    title: 'Вход (Passport)',
                    error: message
                });
            }
            return res.status(401).json({ message });
        }

        return req.login(user, (loginErr) => {
            if (loginErr) {
                return next(loginErr);
            }

            if (wantsHtml(req)) {
                return res.redirect('/protected');
            }

            return res.status(200).json({
                message: 'Authenticated via Passport',
                user
            });
        });
    })(req, res, next);
};

const getPassportRegisterPage = (req, res) => {
    return res.status(200).render('passport/register', {
        title: 'Регистрация (Passport)',
        error: null
    });
};

const postPassportRegister = async (req, res, next) => {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const rawAge = req.body?.age;

    if (!name || !email || !email.includes('@') || !password) {
        if (wantsHtml(req)) {
            return res.status(400).render('passport/register', {
                title: 'Регистрация (Passport)',
                error: 'Заполните имя, корректный email и пароль'
            });
        }
        return res.status(400).json({ message: 'Name, valid email and password are required' });
    }

    let age = 18;
    if (rawAge !== undefined && rawAge !== '') {
        age = Number(rawAge);
        if (Number.isNaN(age) || age <= 0) {
            if (wantsHtml(req)) {
                return res.status(400).render('passport/register', {
                    title: 'Регистрация (Passport)',
                    error: 'Возраст должен быть положительным числом'
                });
            }
            return res.status(400).json({ message: 'Age must be a positive number' });
        }
    }

    try {
        const result = await registerPassportUser({ name, email, password, age });
        if (result.error === 'EXISTS') {
            if (wantsHtml(req)) {
                return res.status(409).render('passport/register', {
                    title: 'Регистрация (Passport)',
                    error: 'Пользователь с таким email уже существует'
                });
            }
            return res.status(409).json({ message: 'User with this email already exists' });
        }

        return req.login(result.user, (loginErr) => {
            if (loginErr) {
                return next(loginErr);
            }

            if (wantsHtml(req)) {
                return res.redirect('/protected');
            }

            return res.status(201).json({
                message: 'Registered and authenticated via Passport',
                user: result.user
            });
        });
    } catch (err) {
        return next(err);
    }
};

const postPassportLogout = (req, res, next) => {
    req.logout((err) => {
        if (err) {
            return next(err);
        }

        if (req.session) {
            return req.session.destroy((destroyErr) => {
                if (destroyErr) {
                    return next(destroyErr);
                }
                res.clearCookie('connect.sid');
                if (wantsHtml(req)) {
                    return res.redirect('/passport/login');
                }
                return res.status(200).json({ message: 'Logged out from Passport session' });
            });
        }

        res.clearCookie('connect.sid');
        if (wantsHtml(req)) {
            return res.redirect('/passport/login');
        }
        return res.status(200).json({ message: 'Logged out from Passport session' });
    });
};

const getProtectedPage = (req, res) => {
    if (wantsHtml(req)) {
        return res.status(200).render('passport/protected', {
            title: 'Защищённый маршрут /protected',
            user: req.user
        });
    }

    return res.status(200).json({
        message: 'Access granted to /protected',
        user: req.user,
        theme: res.locals.theme || 'light'
    });
};

export {
    getPassportLoginPage,
    postPassportLogin,
    getPassportRegisterPage,
    postPassportRegister,
    postPassportLogout,
    getProtectedPage
};