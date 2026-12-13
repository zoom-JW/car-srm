import mongoose from 'mongoose';
import { articleModel } from '../models/articleModel.mjs';
import { parseBatchSize, streamCursorAsNdjson } from '../utils/streamCursor.mjs';

const buildFilterFromQuery = (query = {}) => {
    const filter = {};
    if (typeof query.category === 'string' && query.category.trim()) {
        filter.category = query.category.trim();
    }
    if (query.published === 'true') {
        filter.published = true;
    } else if (query.published === 'false') {
        filter.published = false;
    }
    return filter;
};

const buildProjectionFromQuery = (query = {}) => {
    const projection = {};
    if (typeof query.fields === 'string' && query.fields.trim()) {
        for (const field of query.fields.split(',')) {
            const clean = field.trim();
            if (clean) {
                projection[clean] = 1;
            }
        }
    }
    if (query.excludeId === 'true' && Object.keys(projection).length > 0) {
        projection._id = 0;
    }
    return projection;
};

const normalizeArticleInput = (body) => ({
    title: body.title.trim(),
    content: body.content.trim(),
    authorId: body.authorId,
    category: typeof body.category === 'string' && body.category.trim() ? body.category.trim() : 'general',
    published: body.published !== undefined ? Boolean(body.published) : true
});

const articleControllers = {
    getArticles: async (req, res, next) => {
        try {
            const filter = buildFilterFromQuery(req.query);
            const projection = buildProjectionFromQuery(req.query);
            const articles = await articleModel.findWithProjection(filter, projection);
            res.status(200).render('articles/indexArticle.ejs', { articles, title: 'Список статей' });
        } catch (err) {
            next(err);
        }
    },

    getArticlesWithProjection: async (req, res, next) => {
        try {
            const filter = buildFilterFromQuery(req.query);
            const projection = buildProjectionFromQuery(req.query);
            const articles = await articleModel.findWithProjection(filter, projection);

            return res.status(200).json({
                count: articles.length,
                filter,
                projection,
                articles
            });
        } catch (err) {
            return next(err);
        }
    },

    streamArticles: async (req, res, next) => {
        try {
            if (mongoose.connection.readyState !== 1) {
                return res.status(503).json({ status: 'disconnected', message: 'Database is not connected' });
            }

            const filter = buildFilterFromQuery(req.query);
            const projection = buildProjectionFromQuery(req.query);
            const batchSize = parseBatchSize(req.query.batchSize, 50);
            const cursor = articleModel.getCursor(filter, projection, batchSize);

            return await streamCursorAsNdjson(res, cursor, (doc) => ({
                ...doc,
                id: doc._id ? String(doc._id) : undefined
            }));
        } catch (err) {
            return next(err);
        }
    },

    getArticleStats: async (req, res, next) => {
        try {
            if (mongoose.connection.readyState !== 1) {
                return res.status(503).json({ status: 'disconnected', message: 'Database is not connected' });
            }

            const stats = await articleModel.getStats();
            return res.status(200).json(stats);
        } catch (err) {
            return next(err);
        }
    },

    createArticle: async (req, res, next) => {
        try {
            const { result, article } = await articleModel.insertOne(normalizeArticleInput(req.body));
            return res.status(201).json({
                message: 'Article created (insertOne)',
                insertedId: result.insertedId,
                article
            });
        } catch (err) {
            return next(err);
        }
    },

    createManyArticles: async (req, res, next) => {
        try {
            const rawItems = Array.isArray(req.body) ? req.body : req.body.articles;
            const prepared = rawItems.map(normalizeArticleInput);
            const { result, articles } = await articleModel.insertMany(prepared);

            return res.status(201).json({
                message: 'Articles created (insertMany)',
                insertedCount: result.insertedCount,
                insertedIds: result.insertedIds,
                articles
            });
        } catch (err) {
            return next(err);
        }
    },

    updateManyArticles: async (req, res, next) => {
        try {
            const { filter, update } = req.body;
            const result = await articleModel.updateMany(filter, update);

            return res.status(200).json({
                message: 'Articles updated (updateMany)',
                matchedCount: result.matchedCount,
                modifiedCount: result.modifiedCount
            });
        } catch (err) {
            return next(err);
        }
    },

    deleteManyArticles: async (req, res, next) => {
        try {
            const { filter } = req.body;
            const result = await articleModel.deleteMany(filter);

            return res.status(200).json({
                message: 'Articles deleted (deleteMany)',
                deletedCount: result.deletedCount
            });
        } catch (err) {
            return next(err);
        }
    }
};

const articleIdControllers = {
    getArticleById: async (req, res, next) => {
        try {
            const id = req.params.articleID || req.params.articleId || req.params.id;
            const projection = buildProjectionFromQuery(req.query);
            const article = await articleModel.getById(id, projection);
            if (!article) {
                return res.status(404).type('text/plain').send('Not Found');
            }
            return res.status(200).render('articles/indexArticleId.ejs', {
                article,
                title: article.title || 'Статья'
            });
        } catch (err) {
            return next(err);
        }
    },

    putArticleById: async (req, res, next) => {
        try {
            const id = req.params.articleID || req.params.articleId || req.params.id;
            const { title, content, authorId, category, published } = req.body;
            const updated = await articleModel.updateOne(id, {
                title: title !== undefined ? title.trim() : undefined,
                content: content !== undefined ? content.trim() : undefined,
                authorId,
                category: category !== undefined ? category.trim() : undefined,
                published
            });
            if (!updated) {
                return res.status(404).type('text/plain').send('Not Found');
            }
            return res.status(200).json({
                message: 'Article updated (updateOne)',
                matchedCount: updated.result.matchedCount,
                modifiedCount: updated.result.modifiedCount,
                article: updated.article
            });
        } catch (err) {
            return next(err);
        }
    },

    replaceArticleById: async (req, res, next) => {
        try {
            const id = req.params.articleID || req.params.articleId || req.params.id;
            const replaced = await articleModel.replaceOne(id, normalizeArticleInput(req.body));
            if (!replaced) {
                return res.status(404).type('text/plain').send('Not Found');
            }
            return res.status(200).json({
                message: 'Article replaced (replaceOne)',
                matchedCount: replaced.result.matchedCount,
                modifiedCount: replaced.result.modifiedCount,
                article: replaced.article
            });
        } catch (err) {
            return next(err);
        }
    },

    deleteArticleById: async (req, res, next) => {
        try {
            const id = req.params.articleID || req.params.articleId || req.params.id;
            const result = await articleModel.deleteOne(id);
            if (!result || result.deletedCount === 0) {
                return res.status(404).type('text/plain').send('Not Found');
            }
            return res.status(200).json({
                message: 'Article deleted (deleteOne)',
                deletedCount: result.deletedCount
            });
        } catch (err) {
            return next(err);
        }
    }
};

export { articleControllers, articleIdControllers };
export default { ...articleControllers, ...articleIdControllers };
