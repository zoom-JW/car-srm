import { userModel } from '../models/userModel.mjs';

const formatUser = (user) =>
    `ID: ${user.id} | Name: ${user.name} | Age: ${user.age} | Email: ${user.email}`;

const usersControllers = {
    getUsers: (req, res, next) => {
        try {
            const users = userModel.getAll();

            res.status(200).render('users/indexUser.pug', { users, title: 'Список пользователей' });
        } catch (err) {
            next(err);
        }
    },

    createUser: (req, res, next) => {
        try {
            const { name, age, email } = req.body;
            const created = userModel.create({
                name: name.trim(),
                age: Number(age),
                email: email.trim()
            });
            res.status(201).type('text/plain').send(`User created -> ${formatUser(created)}`);
        } catch (err) {
            next(err);
        }
    }
};

const userIdControllers = {
    getUserId: (req, res, next) => {
        try {
            const id = req.params.userId || req.params.userID || req.params.id;
            const user = userModel.getById(id);
            if (!user) {
                return res.status(404).type('text/plain').send('Not Found');
            }
            res.status(200).render('users/indexUserId.pug', { user, title: user.name });
        } catch (err) {
            next(err);
        }
    },

    putUserId: (req, res, next) => {
        try {
            const id = req.params.userId || req.params.userID || req.params.id;
            const { name, age, email } = req.body;
            const updated = userModel.update(id, {
                name: name !== undefined ? name.trim() : undefined,
                age: age !== undefined ? Number(age) : undefined,
                email: email !== undefined ? email.trim() : undefined
            });
            if (!updated) {
                return res.status(404).type('text/plain').send('Not Found');
            }
            res.status(200).type('text/plain').send(`User updated -> ${formatUser(updated)}`);
        } catch (err) {
            next(err);
        }
    },

    deleteUserId: (req, res, next) => {
        try {
            const id = req.params.userId || req.params.userID || req.params.id;
            const deleted = userModel.remove(id);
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
