import mongoose from 'mongoose';
import { User, userModel } from '../models/userModel.mjs';
import { Article, articleModel } from '../models/articleModel.mjs';
import { parseBatchSize, streamCursorAsNdjson } from '../utils/streamCursor.mjs';

const READY_STATES = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting'
};

const getDbOverview = async (req, res, next) => {
    try {
        const readyState = mongoose.connection.readyState;
        const status = READY_STATES[readyState] || 'unknown';

        if (readyState !== 1) {
            return res.status(503).json({
                status,
                message: 'Database is not connected'
            });
        }

        const collectionsInfo = await mongoose.connection.db.listCollections().toArray();
        const collections = collectionsInfo.map((item) => item.name);
        const [users, articles] = await Promise.all([
            User.find({}, '-password').lean(),
            Article.collection.find({}).toArray()
        ]);

        return res.status(200).json({
            status,
            database: mongoose.connection.name,
            collections,
            usersCount: users.length,
            articlesCount: articles.length,
            users,
            articles
        });
    } catch (err) {
        return next(err);
    }
};

const getDbUsers = async (req, res, next) => {
    try {
        if (mongoose.connection.readyState !== 1) {
            return res.status(503).json({
                status: READY_STATES[mongoose.connection.readyState] || 'unknown',
                message: 'Database is not connected'
            });
        }

        const users = await User.find({}, '-password').lean();
        return res.status(200).json({
            count: users.length,
            users
        });
    } catch (err) {
        return next(err);
    }
};

const getDbArticles = async (req, res, next) => {
    try {
        if (mongoose.connection.readyState !== 1) {
            return res.status(503).json({
                status: READY_STATES[mongoose.connection.readyState] || 'unknown',
                message: 'Database is not connected'
            });
        }

        const articles = await Article.collection.find({}).toArray();
        return res.status(200).json({
            count: articles.length,
            articles
        });
    } catch (err) {
        return next(err);
    }
};

const streamDbUsers = async (req, res, next) => {
    try {
        if (mongoose.connection.readyState !== 1) {
            return res.status(503).json({
                status: READY_STATES[mongoose.connection.readyState] || 'unknown',
                message: 'Database is not connected'
            });
        }

        const filter = {};
        if (typeof req.query.role === 'string' && req.query.role.trim()) {
            filter.role = req.query.role.trim();
        }
        const batchSize = parseBatchSize(req.query.batchSize, 50);
        const cursor = userModel.getCursor(filter, { password: 0 }, batchSize);

        return await streamCursorAsNdjson(res, cursor, (doc) => ({
            ...doc,
            id: doc._id ? String(doc._id) : undefined
        }));
    } catch (err) {
        return next(err);
    }
};

const getDbStats = async (req, res, next) => {
    try {
        if (mongoose.connection.readyState !== 1) {
            return res.status(503).json({
                status: READY_STATES[mongoose.connection.readyState] || 'unknown',
                message: 'Database is not connected'
            });
        }

        const [usersStats, articlesStats] = await Promise.all([
            userModel.getStats(),
            articleModel.getStats()
        ]);

        return res.status(200).json({
            database: mongoose.connection.name,
            users: usersStats,
            articles: articlesStats
        });
    } catch (err) {
        return next(err);
    }
};

export { getDbOverview, getDbUsers, getDbArticles, streamDbUsers, getDbStats };
