import 'dotenv/config';
import express from 'express';
import session from 'express-session';
import cookieParser from 'cookie-parser';
import path from 'path';
import { fileURLToPath } from 'url';
import pug from 'pug';
import ejs from 'ejs';

import { passport } from './config/passport/passportConfig.mjs';
import { themeMid } from './middlewares/themeMid.mjs';
import rootRouter from './routes/rootRouter.mjs';
import themeRouter from './routes/themeRouter.mjs';
import authRouter from './routes/authRouter.mjs';
import passportRouter from './routes/passport/passportRouter.mjs';
import protectedRouter from './routes/passport/protectedRouter.mjs';
import usersRouter from './routes/usersRouter.mjs';
import articlesRouter from './routes/articlesRouter.mjs';
import dbRouter from './routes/dbRouter.mjs';
import { errorHandler, notFoundHandler } from './middlewares/errorMid.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const isProduction = process.env.NODE_ENV === 'production';

if (isProduction && !process.env.SESSION_SECRET) {
    throw new Error('SESSION_SECRET environment variable is required in production');
}

const app = express();

const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:5173')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

app.use((req, res, next) => {
    const origin = req.headers.origin;
    if (origin && (allowedOrigins.includes('*') || allowedOrigins.includes(origin))) {
        res.setHeader('Access-Control-Allow-Origin', origin);
        res.setHeader('Vary', 'Origin');
        res.setHeader('Access-Control-Allow-Credentials', 'true');
        res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    }
    if (req.method === 'OPTIONS') {
        return res.status(204).send();
    }
    return next();
});

if (isProduction) {
    app.set('trust proxy', 1);
}

app.use(cookieParser());
app.use(themeMid);

app.engine('pug', pug.__express);
app.engine('ejs', ejs.__express);

app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'pug');
app.use(express.static(path.join(__dirname, 'public')));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(
    session({
        secret: process.env.SESSION_SECRET || 'dev-session-secret-change-me',
        resave: false,
        saveUninitialized: false,
        cookie: {
            httpOnly: true,
            secure: isProduction,
            sameSite: 'lax',
            maxAge: 24 * 60 * 60 * 1000
        }
    })
);

app.use(passport.initialize());
app.use(passport.session());

app.use('/', rootRouter);
app.use('/theme', themeRouter);
app.use('/auth', authRouter);
app.use('/passport', passportRouter);
app.use('/protected', protectedRouter);
app.use('/users', usersRouter);
app.use('/articles', articlesRouter);
app.use('/db', dbRouter);
app.use(['/api/catalog', '/api/history', '/api/bookings', '/api/worker'], (req, res) => {
    return res.status(404).json({ message: 'Нет такой базы или запроса (на будущее)' });
});

app.use(notFoundHandler);
app.use(errorHandler);

export { app };