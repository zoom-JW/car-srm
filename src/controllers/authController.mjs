import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { JWT_SECRET } from '../middlewares/jwtAuthMid.mjs';
import { userModel } from '../models/userModel.mjs';

const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1h';
const TOKEN_COOKIE_OPTIONS = {
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 60 * 60 * 1000
};

const wantsHtml = (req) => Boolean(req.headers.accept?.includes('text/html'));

const toPublicUser = (user) => ({
    id: user.id,
    name: user.name,
    age: user.age,
    email: user.email,
    role: user.role
});

const verifyPassword = async (plainPassword, storedPassword) => {
    if (!storedPassword) return false;
    if (storedPassword.startsWith('$2a$') || storedPassword.startsWith('$2b$')) {
        return bcrypt.compare(plainPassword, storedPassword);
    }
    return plainPassword === storedPassword;
};

const issueAuthToken = (res, user) => {
    const token = jwt.sign(
        { id: user.id, email: user.email, name: user.name, role: user.role },
        JWT_SECRET,
        { expiresIn: JWT_EXPIRES_IN }
    );

    res.cookie('token', token, TOKEN_COOKIE_OPTIONS);
    return token;
};

const getLoginPage = (req, res) => {
    return res.status(200).render('auth/login', {
        title: 'Вход в аккаунт',
        error: null
    });
};

const postLogin = async (req, res, next) => {
    try {
        const emailUser = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
        const passwordUser = typeof req.body?.password === 'string' ? req.body.password : '';

        if (!emailUser || !passwordUser) {
            if (wantsHtml(req)) {
                return res.status(400).render('auth/login', {
                    title: 'Вход в аккаунт',
                    error: 'Укажите email и пароль'
                });
            }
            return res.status(400).json({ message: 'Email and password are required' });
        }

        const user = await userModel.getByEmail(emailUser);
        const isPasswordValid = user ? await verifyPassword(passwordUser, user.password) : false;

        if (!user || !isPasswordValid) {
            if (wantsHtml(req)) {
                return res.status(401).render('auth/login', {
                    title: 'Вход в аккаунт',
                    error: 'Неверный email или пароль'
                });
            }
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        issueAuthToken(res, user);

        if (wantsHtml(req)) {
            return res.redirect('/auth/me');
        }

        return res.status(200).json({
            message: 'Authenticated',
            user: toPublicUser(user)
        });
    } catch (err) {
        return next(err);
    }
};

const getRegisterPage = (req, res) => {
    return res.status(200).render('auth/register', {
        title: 'Регистрация',
        error: null
    });
};

const postRegister = async (req, res, next) => {
    try {
        const nameUser = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
        const emailUser = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
        const passwordUser = typeof req.body?.password === 'string' ? req.body.password : '';
        const rawAge = req.body?.age;

        if (!nameUser || !emailUser || !emailUser.includes('@') || !passwordUser) {
            if (wantsHtml(req)) {
                return res.status(400).render('auth/register', {
                    title: 'Регистрация',
                    error: 'Заполните имя, корректный email и пароль'
                });
            }
            return res.status(400).json({ message: 'Name, valid email and password are required' });
        }

        let parsedAge = 18;
        if (rawAge !== undefined && rawAge !== '') {
            parsedAge = Number(rawAge);
            if (Number.isNaN(parsedAge) || parsedAge <= 0) {
                if (wantsHtml(req)) {
                    return res.status(400).render('auth/register', {
                        title: 'Регистрация',
                        error: 'Возраст должен быть положительным числом'
                    });
                }
                return res.status(400).json({ message: 'Age must be a positive number' });
            }
        }

        const exists = await userModel.getByEmail(emailUser);
        if (exists) {
            if (wantsHtml(req)) {
                return res.status(409).render('auth/register', {
                    title: 'Регистрация',
                    error: 'Пользователь с таким email уже существует'
                });
            }
            return res.status(409).json({ message: 'User with this email already exists' });
        }

        const passwordHash = await bcrypt.hash(passwordUser, 10);
        const createdUser = await userModel.create({
            name: nameUser,
            age: parsedAge,
            email: emailUser,
            password: passwordHash,
            role: 'user'
        });

        issueAuthToken(res, createdUser);

        if (wantsHtml(req)) {
            return res.redirect('/auth/me');
        }

        return res.status(201).json({
            message: 'Registered',
            user: toPublicUser(createdUser)
        });
    } catch (err) {
        return next(err);
    }
};

const getCurrentUser = (req, res) => {
    return res.status(200).json({
        user: req.user,
        theme: res.locals.theme || 'light'
    });
};

const logout = (req, res) => {
    res.clearCookie('token');

    if (wantsHtml(req)) {
        return res.redirect('/auth/login');
    }

    return res.status(200).json({ message: 'Logged out' });
};

export {
    getLoginPage,
    postLogin,
    getRegisterPage,
    postRegister,
    getCurrentUser,
    logout
};
