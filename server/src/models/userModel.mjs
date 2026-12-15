import mongoose from 'mongoose';

/**
 * Mongoose User Schema
 * - Fields:
 *   - firstName, lastName, name: String
 *   - login: String, unique, sparse
 *   - email: String, unique, sparse, lowercase, trimmed
 *   - phone: String, unique, sparse, trimmed (UA format +380XXXXXXXXX)
 *   - authMethod: 'email' | 'phone' (primary registration identifier)
 *   - age: Number, default 18, min 1, max 150
 *   - password: String (bcrypt hash)
 *   - role: 'client' | 'worker' | 'admin', default 'client'
 *   - cars: Array of car objects
 * - Indexes:
 *   - email (unique, sparse), phone (unique, sparse), login (unique, sparse), { role: 1 }
 */
const userSchema = new mongoose.Schema(
    {
        firstName: {
            type: String,
            trim: true,
            default: ''
        },
        lastName: {
            type: String,
            trim: true,
            default: ''
        },
        name: {
            type: String,
            required: true,
            trim: true,
            minlength: 1,
            maxlength: 100
        },
        login: {
            type: String,
            trim: true,
            unique: true,
            sparse: true
        },
        email: {
            type: String,
            unique: true,
            sparse: true,
            lowercase: true,
            trim: true,
            match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        },
        phone: {
            type: String,
            unique: true,
            sparse: true,
            trim: true,
            match: /^\+380\d{9}$/
        },
        authMethod: {
            type: String,
            enum: ['email', 'phone'],
            default: 'email'
        },
        age: {
            type: Number,
            default: 18,
            min: 1,
            max: 150
        },
        password: {
            type: String,
            default: ''
        },
        role: {
            type: String,
            enum: ['client', 'worker', 'admin'],
            default: 'client'
        },
        cars: {
            type: [mongoose.Schema.Types.Mixed],
            default: []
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

    getByPhone: async (phone) => {
        if (typeof phone !== 'string' || !phone.trim()) {
            return null;
        }
        const doc = await User.findOne({ phone: phone.trim() }).lean();
        return normalizeUser(doc);
    },

    getByLogin: async (login) => {
        if (typeof login !== 'string' || !login.trim()) {
            return null;
        }
        const doc = await User.findOne({ login: login.trim() }).lean();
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
