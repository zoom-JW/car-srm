import passport from 'passport';
import { Strategy as LocalStrategy } from 'passport-local';
import bcrypt from 'bcryptjs';
import { userModel } from '../models/userModel.mjs';

const toSessionUser = (user) => ({
    id: user.id,
    name: user.name,
    age: user.age,
    email: user.email,
    role: user.role
});

const findByEmail = (email) =>
    userModel.getAll().find((item) => item.email.toLowerCase() === email.toLowerCase());

const findById = (id) =>
    userModel.getAll().find((item) => Number(item.id) === Number(id));

const verifyPassword = async (plainPassword, storedPassword) => {
    if (!storedPassword) return false;
    if (storedPassword.startsWith('$2a$') || storedPassword.startsWith('$2b$')) {
        return bcrypt.compare(plainPassword, storedPassword);
    }
    return plainPassword === storedPassword;
};

const registerPassportUser = async ({ name, email, password, age = 18 }) => {
    const normalizedEmail = email.trim().toLowerCase();
    if (findByEmail(normalizedEmail)) {
        return { error: 'EXISTS' };
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const created = userModel.create({
        name: name.trim(),
        age,
        email: normalizedEmail,
        password: passwordHash,
        role: 'user'
    });

    return { user: toSessionUser(created) };
};

passport.use(
    'local',
    new LocalStrategy(
        {
            usernameField: 'email',
            passwordField: 'password'
        },
        async (email, password, done) => {
            try {
                const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
                const rawPassword = typeof password === 'string' ? password : '';

                const user = findByEmail(cleanEmail);
                if (!user) {
                    return done(null, false, { message: 'Неверный email или пароль' });
                }

                const isValid = await verifyPassword(rawPassword, user.password);
                if (!isValid) {
                    return done(null, false, { message: 'Неверный email или пароль' });
                }

                return done(null, toSessionUser(user));
            } catch (err) {
                return done(err);
            }
        }
    )
);

passport.serializeUser((user, done) => {
    done(null, user.id);
});

passport.deserializeUser((id, done) => {
    try {
        const user = findById(id);
        if (!user) {
            return done(null, false);
        }
        return done(null, toSessionUser(user));
    } catch (err) {
        return done(err);
    }
});

export { passport, registerPassportUser };