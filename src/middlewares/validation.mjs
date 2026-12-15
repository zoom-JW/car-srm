import mongoose from 'mongoose';

const validateNumericId = (paramName) => (req, res, next) => {
    const value = req.params[paramName] ?? req.params.id;

    if (!value || !/^\d+$/.test(String(value))) {
        return res
            .status(400)
            .type('text/plain')
            .send(`Invalid ${paramName}: must be a positive integer`);
    }

    next();
};

const validateObjectId = (paramName) => (req, res, next) => {
    const value = req.params[paramName] ?? req.params.id;

    if (!value || !mongoose.isValidObjectId(String(value))) {
        return res
            .status(400)
            .type('text/plain')
            .send(`Invalid ${paramName}: must be a valid MongoDB ObjectId`);
    }

    next();
};
const ALLOWED_USER_ROLES = new Set(['user', 'admin', 'editor', 'author']);

const validateUser = {
    validateCreateUser: (req, res, next) => {
        const { name, age, email, password, role } = req.body || {};

        if (!name || typeof name !== 'string' || !name.trim()) {
            return res.status(400).type('text/plain').send('Validation error: name is required');
        }

        const numericAge = Number(age);
        if (age === undefined || age === null || Number.isNaN(numericAge) || numericAge <= 0) {
            return res.status(400).type('text/plain').send('Validation error: age must be a positive number');
        }

        if (!email || typeof email !== 'string' || !email.includes('@')) {
            return res.status(400).type('text/plain').send('Validation error: valid email is required');
        }

        if (!password || typeof password !== 'string' || !password.trim()) {
            return res.status(400).type('text/plain').send('Validation error: password is required');
        }

        if (role !== undefined && !ALLOWED_USER_ROLES.has(role)) {
            return res.status(400).type('text/plain').send('Validation error: invalid role');
        }

        next();
    },
    validateUpdateUser: (req, res, next) => {
        const { name, age, email, password, role } = req.body || {};

        if (name !== undefined && (typeof name !== 'string' || !name.trim())) {
            return res.status(400).type('text/plain').send('Validation error: name must be a non-empty string');
        }

        if (age !== undefined) {
            const numericAge = Number(age);
            if (Number.isNaN(numericAge) || numericAge <= 0) {
                return res.status(400).type('text/plain').send('Validation error: age must be a positive number');
            }
        }

        if (email !== undefined && (typeof email !== 'string' || !email.includes('@'))) {
            return res.status(400).type('text/plain').send('Validation error: email must be valid');
        }

        if (password !== undefined && (typeof password !== 'string' || !password.trim())) {
            return res.status(400).type('text/plain').send('Validation error: password must be a non-empty string');
        }

        if (role !== undefined && !ALLOWED_USER_ROLES.has(role)) {
            return res.status(400).type('text/plain').send('Validation error: invalid role');
        }

        next();
    },
};
const isValidAuthorId = (authorId) =>
    (typeof authorId === 'number' && Number.isInteger(authorId) && authorId > 0) ||
    (typeof authorId === 'string' && authorId.trim().length > 0);

const ALLOWED_ARTICLE_UPDATE_FIELDS = new Set([
    'title',
    'content',
    'authorId',
    'category',
    'published'
]);

const validatePartialArticleFields = (fields) => {
    const { title, content, authorId, category, published } = fields || {};

    if (title !== undefined && (typeof title !== 'string' || !title.trim())) {
        return 'Validation error: title must be a non-empty string';
    }

    if (content !== undefined && (typeof content !== 'string' || !content.trim())) {
        return 'Validation error: content must be a non-empty string';
    }

    if (authorId !== undefined && !isValidAuthorId(authorId)) {
        return 'Validation error: authorId must be valid';
    }

    if (category !== undefined && (typeof category !== 'string' || !category.trim())) {
        return 'Validation error: category must be a non-empty string';
    }

    if (published !== undefined && typeof published !== 'boolean') {
        return 'Validation error: published must be a boolean';
    }

    return null;
};

const validateSingleArticleFields = (item) => {
    const { title, content, authorId, category, published } = item || {};

    if (!title || typeof title !== 'string' || !title.trim()) {
        return 'Validation error: title is required';
    }

    if (!content || typeof content !== 'string' || !content.trim()) {
        return 'Validation error: content is required';
    }

    if (!isValidAuthorId(authorId)) {
        return 'Validation error: authorId is required';
    }

    if (category !== undefined && (typeof category !== 'string' || !category.trim())) {
        return 'Validation error: category must be a non-empty string';
    }

    if (published !== undefined && typeof published !== 'boolean') {
        return 'Validation error: published must be a boolean';
    }

    return null;
};

const validateArticle = {
    validateCreateArticle: (req, res, next) => {
        const error = validateSingleArticleFields(req.body);
        if (error) {
            return res.status(400).type('text/plain').send(error);
        }

        next();
    },

    validateCreateManyArticles: (req, res, next) => {
        const items = Array.isArray(req.body) ? req.body : req.body?.articles;

        if (!Array.isArray(items) || items.length === 0) {
            return res
                .status(400)
                .type('text/plain')
                .send('Validation error: provide a non-empty array of articles');
        }

        for (let i = 0; i < items.length; i++) {
            const error = validateSingleArticleFields(items[i]);
            if (error) {
                return res.status(400).type('text/plain').send(`Item [${i}]: ${error}`);
            }
        }

        next();
    },

    validateUpdateArticle: (req, res, next) => {
        const error = validatePartialArticleFields(req.body);
        if (error) {
            return res.status(400).type('text/plain').send(error);
        }

        next();
    },

    validateUpdateManyArticles: (req, res, next) => {
        const { filter, update } = req.body || {};

        if (!filter || typeof filter !== 'object' || Array.isArray(filter)) {
            return res.status(400).type('text/plain').send('Validation error: filter object is required');
        }

        if (!update || typeof update !== 'object' || Array.isArray(update) || Object.keys(update).length === 0) {
            return res.status(400).type('text/plain').send('Validation error: non-empty update object is required');
        }

        const unknownKeys = Object.keys(update).filter((key) => !ALLOWED_ARTICLE_UPDATE_FIELDS.has(key));
        if (unknownKeys.length > 0) {
            return res
                .status(400)
                .type('text/plain')
                .send(`Validation error: disallowed update fields: ${unknownKeys.join(', ')}`);
        }

        const error = validatePartialArticleFields(update);
        if (error) {
            return res.status(400).type('text/plain').send(error);
        }

        next();
    },

    validateDeleteManyArticles: (req, res, next) => {
        const filter = req.body?.filter;

        if (!filter || typeof filter !== 'object' || Array.isArray(filter)) {
            return res.status(400).type('text/plain').send('Validation error: filter object is required');
        }

        next();
    }
};
export {
    validateNumericId, validateObjectId, validateUser, validateArticle
}