import mongoose from 'mongoose';

/**
 * Mongoose Article Schema
 * - Fields:
 *   - title: String, required, trimmed, 1..200 chars
 *   - content: String, required, trimmed, min 1 char
 *   - authorId: Mixed (ObjectId or numeric ID), required
 *   - category: String, default 'general', trimmed, 1..60 chars
 *   - published: Boolean, default true
 * - Indexes:
 *   - { category: 1, published: 1 } (compound filter index)
 *   - { authorId: 1 }
 *   - { createdAt: -1 }
 */
const articleSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true,
            minlength: 1,
            maxlength: 200
        },
        content: {
            type: String,
            required: true,
            trim: true,
            minlength: 1
        },
        authorId: {
            type: mongoose.Schema.Types.Mixed,
            required: true
        },
        category: {
            type: String,
            default: 'general',
            trim: true,
            minlength: 1,
            maxlength: 60
        },
        published: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true
    }
);

articleSchema.index({ category: 1, published: 1 });
articleSchema.index({ authorId: 1 });
articleSchema.index({ createdAt: -1 });

const Article = mongoose.models.Article || mongoose.model('Article', articleSchema);

const normalizeArticle = (doc) => {
    if (!doc) return null;
    const obj = typeof doc.toObject === 'function' ? doc.toObject() : doc;
    return {
        ...obj,
        id: obj._id ? String(obj._id) : undefined
    };
};

const sanitizeUpdateFields = (fields) =>
    Object.fromEntries(
        Object.entries(fields).filter(([, value]) => value !== undefined)
    );

export const articleModel = {
    findWithProjection: async (filter = {}, projection = {}) => {
        const docs = await Article.find(filter, projection).lean();
        return docs.map(normalizeArticle);
    },

    getAll: async () => {
        const docs = await Article.find().lean();
        return docs.map(normalizeArticle);
    },

    getCursor: (filter = {}, projection = {}, batchSize = 50) => {
        return Article.find(filter, projection).batchSize(batchSize).lean().cursor();
    },

    getStats: async () => {
        const [stats] = await Article.aggregate([
            {
                $facet: {
                    summary: [
                        {
                            $group: {
                                _id: null,
                                totalArticles: { $sum: 1 },
                                publishedCount: {
                                    $sum: { $cond: ['$published', 1, 0] }
                                },
                                unpublishedCount: {
                                    $sum: { $cond: ['$published', 0, 1] }
                                },
                                avgContentLength: {
                                    $avg: { $strLenCP: { $ifNull: ['$content', ''] } }
                                },
                                uniqueAuthorsSet: { $addToSet: '$authorId' },
                                uniqueCategoriesSet: { $addToSet: '$category' }
                            }
                        },
                        {
                            $project: {
                                _id: 0,
                                totalArticles: 1,
                                publishedCount: 1,
                                unpublishedCount: 1,
                                avgContentLength: { $round: ['$avgContentLength', 2] },
                                uniqueAuthorsCount: { $size: '$uniqueAuthorsSet' },
                                uniqueCategoriesCount: { $size: '$uniqueCategoriesSet' }
                            }
                        }
                    ],
                    byCategory: [
                        {
                            $group: {
                                _id: '$category',
                                count: { $sum: 1 },
                                publishedCount: {
                                    $sum: { $cond: ['$published', 1, 0] }
                                },
                                avgContentLength: {
                                    $avg: { $strLenCP: { $ifNull: ['$content', ''] } }
                                },
                                uniqueAuthors: { $addToSet: '$authorId' }
                            }
                        },
                        {
                            $project: {
                                _id: 0,
                                category: '$_id',
                                count: 1,
                                publishedCount: 1,
                                avgContentLength: { $round: ['$avgContentLength', 2] },
                                uniqueAuthorsCount: { $size: '$uniqueAuthors' }
                            }
                        },
                        { $sort: { count: -1, category: 1 } }
                    ]
                }
            }
        ]);

        return {
            summary: stats?.summary?.[0] || {
                totalArticles: 0,
                publishedCount: 0,
                unpublishedCount: 0,
                avgContentLength: 0,
                uniqueAuthorsCount: 0,
                uniqueCategoriesCount: 0
            },
            byCategory: stats?.byCategory || []
        };
    },

    getById: async (id, projection = {}) => {
        if (!mongoose.isValidObjectId(id)) {
            return null;
        }
        const doc = await Article.findById(id, projection).lean();
        return normalizeArticle(doc);
    },

    insertOne: async (fields) => {
        const doc = await Article.create({
            title: fields.title,
            content: fields.content,
            authorId: fields.authorId,
            category: fields.category || 'general',
            published: fields.published !== undefined ? fields.published : true
        });
        return {
            result: { acknowledged: true, insertedId: doc._id },
            article: normalizeArticle(doc)
        };
    },

    insertMany: async (items) => {
        const payloads = items.map((fields) => ({
            title: fields.title,
            content: fields.content,
            authorId: fields.authorId,
            category: fields.category || 'general',
            published: fields.published !== undefined ? fields.published : true
        }));
        const docs = await Article.insertMany(payloads, { ordered: true });
        const insertedIds = Object.fromEntries(docs.map((doc, index) => [index, doc._id]));
        return {
            result: {
                acknowledged: true,
                insertedCount: docs.length,
                insertedIds
            },
            articles: docs.map(normalizeArticle)
        };
    },

    updateOne: async (id, fields) => {
        if (!mongoose.isValidObjectId(id)) {
            return null;
        }
        const updates = sanitizeUpdateFields(fields);
        const result = await Article.updateOne(
            { _id: id },
            { $set: updates },
            { runValidators: true }
        );

        if (result.matchedCount === 0) {
            return null;
        }

        const updatedDoc = await Article.findById(id).lean();
        return {
            result,
            article: normalizeArticle(updatedDoc)
        };
    },

    updateMany: async (filter, fields) => {
        const updates = sanitizeUpdateFields(fields);
        return Article.updateMany(filter, { $set: updates }, { runValidators: true });
    },

    replaceOne: async (id, replacement) => {
        if (!mongoose.isValidObjectId(id)) {
            return null;
        }
        const existing = await Article.findById(id).lean();
        if (!existing) {
            return null;
        }

        const now = new Date();
        const payload = {
            title: replacement.title,
            content: replacement.content,
            authorId: replacement.authorId,
            category: replacement.category || 'general',
            published: replacement.published !== undefined ? replacement.published : true,
            createdAt: existing.createdAt || now,
            updatedAt: now
        };

        const result = await Article.replaceOne({ _id: id }, payload, { runValidators: true });
        if (result.matchedCount === 0) {
            return null;
        }

        const replacedDoc = await Article.findById(id).lean();
        return {
            result,
            article: normalizeArticle(replacedDoc)
        };
    },

    deleteOne: async (id) => {
        if (!mongoose.isValidObjectId(id)) {
            return null;
        }
        return Article.deleteOne({ _id: id });
    },

    deleteMany: async (filter) => {
        return Article.deleteMany(filter);
    }
};

export { Article };
