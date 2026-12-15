import bcrypt from 'bcryptjs';
import { userModel } from '../models/userModel.mjs';

const formatUser = (user) =>
    `ID: ${user.id} | Name: ${user.name} | Age: ${user.age} | Email: ${user.email}`;

const usersControllers = {
    getUsers: async (req, res, next) => {
        try {
            const users = await userModel.getAll();

            res.status(200).render('users/indexUser.pug', { users, title: 'Список пользователей' });
        } catch (err) {
            next(err);
        }
    },

    createUser: async (req, res, next) => {
        try {
            const { name, age, email, password, role } = req.body;
            const existing = await userModel.getByEmail(email);
            if (existing) {
                return res.status(409).type('text/plain').send('User with this email already exists');
            }

            const passwordHash = await bcrypt.hash(password, 10);
            const created = await userModel.create({
                name: name.trim(),
                age: Number(age),
                email: email.trim().toLowerCase(),
                password: passwordHash,
                role: role || 'user'
            });
            res.status(201).type('text/plain').send(`User created -> ${formatUser(created)}`);
        } catch (err) {
            next(err);
        }
    }
};

const userIdControllers = {
    getUserId: async (req, res, next) => {
        try {
            const id = req.params.userId || req.params.userID || req.params.id;
            const user = await userModel.getById(id);
            if (!user) {
                return res.status(404).type('text/plain').send('Not Found');
            }
            res.status(200).render('users/indexUserId.pug', { user, title: user.name });
        } catch (err) {
            next(err);
        }
    },

    putUserId: async (req, res, next) => {
        try {
            const id = req.params.userId || req.params.userID || req.params.id;
            const { name, age, email, password, role } = req.body;

            if (role !== undefined && req.user?.role !== 'admin') {
                return res.status(403).type('text/plain').send('Forbidden: only admin can change role');
            }

            const passwordHash = password !== undefined ? await bcrypt.hash(password, 10) : undefined;
            const updated = await userModel.update(id, {
                name: name !== undefined ? name.trim() : undefined,
                age: age !== undefined ? Number(age) : undefined,
                email: email !== undefined ? email.trim().toLowerCase() : undefined,
                password: passwordHash,
                role
            });
            if (!updated) {
                return res.status(404).type('text/plain').send('Not Found');
            }
            res.status(200).type('text/plain').send(`User updated -> ${formatUser(updated)}`);
        } catch (err) {
            next(err);
        }
    },

    deleteUserId: async (req, res, next) => {
        try {
            const id = req.params.userId || req.params.userID || req.params.id;
            const deleted = await userModel.remove(id);
            if (!deleted) {
                return res.status(404).type('text/plain').send('Not Found');
            }
            res.status(204).send();
        } catch (err) {
            next(err);
        }
    }
};

export { usersControllers, userIdControllers };
export default { ...usersControllers, ...userIdControllers };
