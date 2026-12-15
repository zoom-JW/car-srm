import mongoose from 'mongoose';

/**
 * Mongoose User Schema
 * - Fields:
 *   - name: String, required, trimmed, 1..100 chars
 *   - age: Number, default 18, min 1, max 150
 *   - email: String, required, unique, lowercase, trimmed, email format
 *   - password: String (bcrypt hash), default ''
 *   - role: String, enum ['user', 'admin', 'editor', 'author'], default 'user'
 * - Indexes:
 *   - email (unique)
 *   - role (ascending)
 */
const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
            minlength: 1,
            maxlength: 100
        },
        age: {
            type: Number,
            default: 18,
            min: 1,
            max: 150
        },
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
            match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        },
        password: {
            type: String,
            default: ''
        },
        role: {
            type: String,
            enum: ['user', 'admin', 'editor', 'author'],
            default: 'user'
        }
    },
    {
        timestamps: true
    }
);

userSchema.index({ role: 1 });

const User = mongoose.models.User || mongoose.model('User', userSchema);

const normalizeUser = (doc) => {
    if (!doc) return null;
    const obj = typeof doc.toObject === 'function' ? doc.toObject() : doc;
    return {
        ...obj,
        id: String(obj._id)
    };
};

export const userModel = {
    getAll: async () => {
        const docs = await User.find().lean();
        return docs.map(normalizeUser);
    },

    getCursor: (filter = {}, projection = { password: 0 }, batchSize = 50) => {
        return User.find(filter, projection).batchSize(batchSize).lean().cursor();
    },

    getStats: async () => {
        const [stats] = await User.aggregate([
            {
                $facet: {
                    summary: [
                        {
                            $group: {
                                _id: null,
                                totalUsers: { $sum: 1 },
                                avgAge: { $avg: '$age' },
                                minAge: { $min: '$age' },
                                maxAge: { $max: '$age' },
                                sumAge: { $sum: '$age' },
                                uniqueRolesSet: { $addToSet: '$role' }
                            }
                        },
                        {
                            $project: {
                                _id: 0,
                                totalUsers: 1,
                                avgAge: { $round: ['$avgAge', 2] },
                                minAge: 1,
                                maxAge: 1,
                                sumAge: 1,
                                uniqueRolesCount: { $size: '$uniqueRolesSet' },
                                uniqueRoles: '$uniqueRolesSet'
                            }
                        }
                    ],
                    byRole: [
                        {
                            $group: {
                                _id: '$role',
                                count: { $sum: 1 },
                                avgAge: { $avg: '$age' }
                            }
                        },
                        {
                            $project: {
                                _id: 0,
                                role: '$_id',
                                count: 1,
                                avgAge: { $round: ['$avgAge', 2] }
                            }
                        },
                        { $sort: { count: -1, role: 1 } }
                    ]
                }
            }
        ]);

        return {
            summary: stats?.summary?.[0] || {
                totalUsers: 0,
                avgAge: 0,
                minAge: null,
                maxAge: null,
                sumAge: 0,
                uniqueRolesCount: 0,
                uniqueRoles: []
            },
            byRole: stats?.byRole || []
        };
    },

    getById: async (id) => {
        if (!mongoose.isValidObjectId(id)) {
            return null;
        }
        const doc = await User.findById(id).lean();
        return normalizeUser(doc);
    },

    getByEmail: async (email) => {
        if (typeof email !== 'string' || !email.trim()) {
            return null;
        }
        const doc = await User.findOne({ email: email.trim().toLowerCase() }).lean();
        return normalizeUser(doc);
    },

    create: async (fields) => {
        const doc = await User.create(fields);
        return normalizeUser(doc);
    },

    update: async (id, fields) => {
        if (!mongoose.isValidObjectId(id)) {
            return null;
        }
        const definedUpdates = Object.fromEntries(
            Object.entries(fields).filter(([, value]) => value !== undefined)
        );
        const doc = await User.findByIdAndUpdate(id, definedUpdates, {
            new: true,
            runValidators: true
        }).lean();
        return normalizeUser(doc);
    },

    remove: async (id) => {
        if (!mongoose.isValidObjectId(id)) {
            return false;
        }
        const deleted = await User.findByIdAndDelete(id).lean();
        return Boolean(deleted);
    }
};

export { User };
