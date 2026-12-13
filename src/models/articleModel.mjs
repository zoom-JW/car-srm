import mongoose from 'mongoose';

const articleSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true
        },
        content: {
            type: String,
            required: true,
            trim: true
        },
        authorId: {
            type: mongoose.Schema.Types.Mixed,
            required: true
        },
        category: {
            type: String,
            default: 'general',
            trim: true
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

const Article = mongoose.models.Article || mongoose.model('Article', articleSchema);

const normalizeArticle = (doc) => {
    if (!doc) return null;
    return {
        ...doc,
        id: doc._id ? String(doc._id) : undefined
    };
};

const sanitizeUpdateFields = (fields) =>
    Object.fromEntries(
        Object.entries(fields).filter(([, value]) => value !== undefined)
    );

export const articleModel = {
    findWithProjection: async (filter = {}, projection = {}) => {
        const docs = await Article.collection.find(filter, { projection }).toArray();
        return docs.map(normalizeArticle);
    },

    getAll: async () => {
        const docs = await Article.collection.find({}).toArray();
        return docs.map(normalizeArticle);
    },

    getCursor: (filter = {}, projection = {}, batchSize = 50) => {
        return Article.collection.find(filter, { projection }).batchSize(batchSize);
    },

    getStats: async () => {
        const [stats] = await Article.collection
            .aggregate([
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
            ])
            .toArray();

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
        const doc = await Article.collection.findOne(
            { _id: new mongoose.Types.ObjectId(id) },
            { projection }
        );
        return normalizeArticle(doc);
    },

    insertOne: async (fields) => {
        const now = new Date();
        const payload = {
            title: fields.title,
            content: fields.content,
            authorId: fields.authorId,
            category: fields.category || 'general',
            published: fields.published !== undefined ? Boolean(fields.published) : true,
            createdAt: now,
            updatedAt: now
        };
        const result = await Article.collection.insertOne(payload);
        return {
            result,
            article: normalizeArticle({ _id: result.insertedId, ...payload })
        };
    },

    insertMany: async (items) => {
        const now = new Date();
        const payloads = items.map((fields) => ({
            title: fields.title,
            content: fields.content,
            authorId: fields.authorId,
            category: fields.category || 'general',
            published: fields.published !== undefined ? Boolean(fields.published) : true,
            createdAt: now,
            updatedAt: now
        }));
        const result = await Article.collection.insertMany(payloads);
        const articles = payloads.map((payload, index) =>
            normalizeArticle({ _id: result.insertedIds[index], ...payload })
        );
        return { result, articles };
    },

    updateOne: async (id, fields) => {
        if (!mongoose.isValidObjectId(id)) {
            return null;
        }
        const updates = sanitizeUpdateFields(fields);
        updates.updatedAt = new Date();

        const objectId = new mongoose.Types.ObjectId(id);
        const result = await Article.collection.updateOne(
            { _id: objectId },
            { $set: updates }
        );

        if (result.matchedCount === 0) {
            return null;
        }

        const updatedDoc = await Article.collection.findOne({ _id: objectId });
        return {
            result,
            article: normalizeArticle(updatedDoc)
        };
    },

    updateMany: async (filter, fields) => {
        const updates = sanitizeUpdateFields(fields);
        updates.updatedAt = new Date();

        return Article.collection.updateMany(filter, { $set: updates });
    },

    replaceOne: async (id, replacement) => {
        if (!mongoose.isValidObjectId(id)) {
            return null;
        }
        const now = new Date();
        const objectId = new mongoose.Types.ObjectId(id);
        const payload = {
            title: replacement.title,
            content: replacement.content,
            authorId: replacement.authorId,
            category: replacement.category || 'general',
            published: replacement.published !== undefined ? Boolean(replacement.published) : true,
            updatedAt: now
        };

        const result = await Article.collection.replaceOne({ _id: objectId }, payload);
        if (result.matchedCount === 0) {
            return null;
        }

        const replacedDoc = await Article.collection.findOne({ _id: objectId });
        return {
            result,
            article: normalizeArticle(replacedDoc)
        };
    },

    deleteOne: async (id) => {
        if (!mongoose.isValidObjectId(id)) {
            return null;
        }
        return Article.collection.deleteOne({ _id: new mongoose.Types.ObjectId(id) });
    },

    deleteMany: async (filter) => {
        return Article.collection.deleteMany(filter);
    }
};

export { Article };
