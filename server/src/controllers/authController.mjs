import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { JWT_SECRET } from '../middlewares/jwtAuthMid.mjs';
import { userModel } from '../models/userModel.mjs';

const isProduction = process.env.NODE_ENV === 'production';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1h';
const TOKEN_COOKIE_OPTIONS = {
    httpOnly: true,
    secure: isProduction,
    sameSite: 'lax',
    maxAge: 60 * 60 * 1000
};

const wantsHtml = (req) => Boolean(req.headers.accept?.includes('text/html'));

const normalizeUaPhone = (value) => {
    if (typeof value !== 'string') return null;
    const cleaned = value.trim().replace(/[\s\-()]/g, '');
    return /^\+380\d{9}$/.test(cleaned) ? cleaned : null;
};

const isValidEmail = (value) =>
    typeof value === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

const toPublicUser = (user) => ({
    id: user.id,
    firstName: user.firstName || '',
    lastName: user.lastName || '',
    name: user.name,
    login: user.login || '',
    email: user.email || '',
    phone: user.phone || '',
    authMethod: user.authMethod || 'email',
    age: user.age,
    role: user.role,
    cars: Array.isArray(user.cars) ? user.cars : []
});

const verifyPassword = async (plainPassword, storedPassword) => {
    if (!storedPassword || typeof plainPassword !== 'string') return false;
    return bcrypt.compare(plainPassword, storedPassword);
};

const issueAuthToken = (res, user) => {
    const token = jwt.sign(
        { id: user.id, email: user.email || '', phone: user.phone || '', name: user.name, role: user.role },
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
        const rawMethod = req.body?.authMethod;
        const rawPhone = typeof req.body?.phone === 'string' ? req.body.phone.trim() : '';
        const rawEmail = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
        const passwordUser = typeof req.body?.password === 'string' ? req.body.password : '';

        const method = rawMethod === 'phone' || (!rawEmail && rawPhone) ? 'phone' : 'email';

        let user = null;
        if (method === 'phone') {
            const normalizedPhone = normalizeUaPhone(rawPhone);
            if (!normalizedPhone || !passwordUser) {
                if (wantsHtml(req)) {
                    return res.status(400).render('auth/login', {
                        title: 'Вход в аккаунт',
                        error: 'Укажите телефон (+380XXXXXXXXX) и пароль'
                    });
                }
                return res.status(400).json({ message: 'Valid UA phone (+380XXXXXXXXX) and password are required' });
            }
            user = await userModel.getByPhone(normalizedPhone);
        } else {
            if (!rawEmail || !passwordUser) {
                if (wantsHtml(req)) {
                    return res.status(400).render('auth/login', {
                        title: 'Вход в аккаунт',
                        error: 'Укажите email и пароль'
                    });
                }
                return res.status(400).json({ message: 'Email and password are required' });
            }
            user = await userModel.getByEmail(rawEmail);
        }

        const isPasswordValid = user ? await verifyPassword(passwordUser, user.password) : false;

        if (!user || !isPasswordValid) {
            if (wantsHtml(req)) {
                return res.status(401).render('auth/login', {
                    title: 'Вход в аккаунт',
                    error: 'Неверные учетные данные'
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
        const authMethod = req.body?.authMethod === 'phone' ? 'phone' : 'email';
        const firstName = typeof req.body?.firstName === 'string' ? req.body.firstName.trim() : '';
        const lastName = typeof req.body?.lastName === 'string' ? req.body.lastName.trim() : '';
        const rawName = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
        const nameUser = (rawName || `${firstName} ${lastName}`).trim();
        const loginUser = typeof req.body?.login === 'string' ? req.body.login.trim() : '';
        const rawEmail = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
        const rawPhone = typeof req.body?.phone === 'string' ? req.body.phone.trim() : '';
        const passwordUser = typeof req.body?.password === 'string' ? req.body.password : '';
        const rawAge = req.body?.age;

        if (!nameUser || !passwordUser) {
            if (wantsHtml(req)) {
                return res.status(400).render('auth/register', {
                    title: 'Регистрация',
                    error: 'Заполните имя и пароль'
                });
            }
            return res.status(400).json({ message: 'Name and password are required' });
        }

        let validEmail;
        if (authMethod === 'email') {
            if (!isValidEmail(rawEmail)) {
                if (wantsHtml(req)) {
                    return res.status(400).render('auth/register', {
                        title: 'Регистрация',
                        error: 'Укажите корректный email'
                    });
                }
                return res.status(400).json({ message: 'Valid email is required' });
            }
            validEmail = rawEmail;
        } else if (rawEmail) {
            if (!isValidEmail(rawEmail)) {
                return res.status(400).json({ message: 'Invalid email format' });
            }
            validEmail = rawEmail;
        }

        let validPhone;
        if (authMethod === 'phone') {
            const normalized = normalizeUaPhone(rawPhone);
            if (!normalized) {
                return res.status(400).json({ message: 'Valid UA phone (+380XXXXXXXXX) is required' });
            }
            validPhone = normalized;
        } else if (rawPhone) {
            const normalized = normalizeUaPhone(rawPhone);
            if (!normalized) {
                return res.status(400).json({ message: 'Phone must match UA format +380XXXXXXXXX' });
            }
            validPhone = normalized;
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

        if (validEmail && (await userModel.getByEmail(validEmail))) {
            if (wantsHtml(req)) {
                return res.status(409).render('auth/register', {
                    title: 'Регистрация',
                    error: 'Пользователь с таким email уже существует'
                });
            }
            return res.status(409).json({ message: 'User with this email already exists' });
        }

        if (validPhone && (await userModel.getByPhone(validPhone))) {
            return res.status(409).json({ message: 'User with this phone already exists' });
        }

        if (loginUser && (await userModel.getByLogin(loginUser))) {
            return res.status(409).json({ message: 'User with this login already exists' });
        }

        const cars = req.body?.car
            ? [req.body.car]
            : Array.isArray(req.body?.cars)
              ? req.body.cars
              : [];

        const passwordHash = await bcrypt.hash(passwordUser, 10);
        const createdUser = await userModel.create({
            firstName,
            lastName,
            name: nameUser,
            ...(loginUser ? { login: loginUser } : {}),
            ...(validEmail ? { email: validEmail } : {}),
            ...(validPhone ? { phone: validPhone } : {}),
            authMethod,
            age: parsedAge,
            password: passwordHash,
            role: 'client',
            cars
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

const getCurrentUser = async (req, res, next) => {
    try {
        const user = await userModel.getById(req.user?.id);
        if (!user) {
            return res.status(401).json({ message: 'Unauthorized: user not found' });
        }
        return res.status(200).json({
            user: toPublicUser(user),
            theme: res.locals.theme || 'light'
        });
    } catch (err) {
        return next(err);
    }
};

const updateCurrentUser = async (req, res, next) => {
    try {
        const current = await userModel.getById(req.user?.id);
        if (!current) {
            return res.status(401).json({ message: 'Unauthorized: user not found' });
        }

        const primaryMethod = current.authMethod || 'email';

        if (req.body?.login !== undefined && String(req.body.login).trim() !== (current.login || '')) {
            return res.status(400).json({ message: 'Основной логин нельзя изменить' });
        }

        const updates = {};

        if (req.body?.firstName !== undefined) {
            updates.firstName = String(req.body.firstName).trim();
        }
        if (req.body?.lastName !== undefined) {
            updates.lastName = String(req.body.lastName).trim();
        }
        if (req.body?.name !== undefined) {
            const trimmedName = String(req.body.name).trim();
            if (!trimmedName) {
                return res.status(400).json({ message: 'Name cannot be empty' });
            }
            updates.name = trimmedName;
        }
        if (Array.isArray(req.body?.cars)) {
            updates.cars = req.body.cars;
        }

        if (req.body?.email !== undefined) {
            const nextEmail = String(req.body.email).trim().toLowerCase();
            if (primaryMethod === 'email') {
                if (nextEmail !== (current.email || '')) {
                    return res.status(400).json({ message: 'Основной email регистрации нельзя изменить' });
                }
            } else if (nextEmail) {
                if (!isValidEmail(nextEmail)) {
                    return res.status(400).json({ message: 'Invalid email format' });
                }
                const existing = await userModel.getByEmail(nextEmail);
                if (existing && String(existing.id) !== String(current.id)) {
                    return res.status(409).json({ message: 'User with this email already exists' });
                }
                updates.email = nextEmail;
            }
        }

        if (req.body?.phone !== undefined) {
            const rawPhone = String(req.body.phone).trim();
            if (primaryMethod === 'phone') {
                const normalized = normalizeUaPhone(rawPhone);
                if (normalized !== (current.phone || '')) {
                    return res.status(400).json({ message: 'Основной телефон регистрации нельзя изменить' });
                }
            } else if (rawPhone) {
                const normalized = normalizeUaPhone(rawPhone);
                if (!normalized) {
                    return res.status(400).json({ message: 'Phone must match UA format +380XXXXXXXXX' });
                }
                const existing = await userModel.getByPhone(normalized);
                if (existing && String(existing.id) !== String(current.id)) {
                    return res.status(409).json({ message: 'User with this phone already exists' });
                }
                updates.phone = normalized;
            }
        }

        const updated = Object.keys(updates).length > 0
            ? await userModel.update(current.id, updates)
            : current;

        return res.status(200).json({
            message: 'Profile updated',
            user: toPublicUser(updated)
        });
    } catch (err) {
        return next(err);
    }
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
    updateCurrentUser,
    logout
};
