import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { app } from '../src/app.mjs';
import { userModel } from '../src/models/userModel.mjs';
import { JWT_SECRET } from '../src/middlewares/jwtAuthMid.mjs';

describe('Auth, Passport, Cookies, Static & RBAC', () => {
    let store;

    beforeEach(() => {
        vi.restoreAllMocks();
        store = [];

        vi.spyOn(userModel, 'getAll').mockImplementation(async () => [...store]);
        vi.spyOn(userModel, 'getByEmail').mockImplementation(async (email) => {
            const clean = String(email).trim().toLowerCase();
            return store.find((u) => u.email === clean) || null;
        });
        vi.spyOn(userModel, 'getById').mockImplementation(async (id) => {
            return store.find((u) => u.id === String(id)) || null;
        });
        vi.spyOn(userModel, 'create').mockImplementation(async (fields) => {
            const id = `67a1b2c3d4e5f60718293a0${store.length + 1}`;
            const created = {
                _id: id,
                id,
                role: 'user',
                age: 18,
                ...fields,
                email: fields.email.toLowerCase()
            };
            store.push(created);
            return created;
        });
        vi.spyOn(userModel, 'update').mockImplementation(async (id, fields) => {
            const idx = store.findIndex((u) => u.id === String(id));
            if (idx === -1) return null;
            const updates = Object.fromEntries(
                Object.entries(fields).filter(([, v]) => v !== undefined)
            );
            store[idx] = { ...store[idx], ...updates };
            return store[idx];
        });
        vi.spyOn(userModel, 'remove').mockImplementation(async (id) => {
            const idx = store.findIndex((u) => u.id === String(id));
            if (idx === -1) return false;
            store.splice(idx, 1);
            return true;
        });
    });

    it('serves static favicon.ico, style.css and sets theme cookie', async () => {
        const agent = request.agent(app);

        expect((await agent.get('/favicon.ico')).status).toBe(200);
        expect((await agent.get('/style.css')).status).toBe(200);

        const themeRes = await agent.get('/theme/dark');
        expect(themeRes.status).toBe(200);
        expect(themeRes.body.theme).toBe('dark');

        const loginPage = await agent.get('/auth/login');
        expect(loginPage.status).toBe(200);
        expect(loginPage.text).toContain('rel="icon" href="/favicon.ico"');
        expect(loginPage.text).toContain('data-theme="dark"');
    });

    it('registers, logs in, reads /auth/me and logs out via JWT httpOnly cookie', async () => {
        const agent = request.agent(app);

        const reg = await agent.post('/auth/register').send({
            name: 'Alice',
            age: 24,
            email: 'alice@example.com',
            password: 'secret'
        });
        expect(reg.status).toBe(201);
        expect(reg.headers['set-cookie']?.some((c) => c.startsWith('token=') && c.includes('HttpOnly'))).toBe(true);
        expect(store[0].password).not.toBe('secret');
        expect(await bcrypt.compare('secret', store[0].password)).toBe(true);

        const dup = await agent.post('/auth/register').send({
            name: 'Alice2',
            age: 25,
            email: 'alice@example.com',
            password: 'secret'
        });
        expect(dup.status).toBe(409);

        const me = await agent.get('/auth/me');
        expect(me.status).toBe(200);
        expect(me.body.user.email).toBe('alice@example.com');

        const out = await agent.post('/auth/logout');
        expect(out.status).toBe(200);
        expect((await agent.get('/auth/me')).status).toBe(401);

        const badLogin = await agent.post('/auth/login').send({
            email: 'alice@example.com',
            password: 'wrong'
        });
        expect(badLogin.status).toBe(401);

        const goodLogin = await agent.post('/auth/login').send({
            email: 'alice@example.com',
            password: 'secret'
        });
        expect(goodLogin.status).toBe(200);
        expect((await agent.get('/auth/me')).status).toBe(200);
    });

    it('supports Passport registration, session cookie, /protected access and logout', async () => {
        const agent = request.agent(app);

        expect((await request(app).get('/protected')).status).toBe(401);

        const reg = await agent.post('/passport/register').send({
            name: 'Bob',
            age: 30,
            email: 'bob@example.com',
            password: 'pass'
        });
        expect(reg.status).toBe(201);
        expect(reg.headers['set-cookie']?.some((c) => c.startsWith('connect.sid=') && c.includes('HttpOnly'))).toBe(true);

        const prot = await agent.get('/protected');
        expect(prot.status).toBe(200);
        expect(prot.body.user.email).toBe('bob@example.com');

        expect((await agent.post('/passport/logout')).status).toBe(200);
        expect((await agent.get('/protected')).status).toBe(401);

        expect((await agent.post('/passport/login').send({
            email: 'bob@example.com',
            password: 'pass'
        })).status).toBe(200);
        expect((await agent.get('/protected')).status).toBe(200);
    });

    it('enforces RBAC: blocks x-user-role header bypass and restricts /users mutations', async () => {
        const userId = '67a1b2c3d4e5f60718293a01';
        const otherId = '67a1b2c3d4e5f60718293a02';
        const passwordHash = await bcrypt.hash('123', 10);

        store.push(
            { _id: userId, id: userId, name: 'User', age: 20, email: 'user@example.com', password: passwordHash, role: 'user' },
            { _id: otherId, id: otherId, name: 'Other', age: 25, email: 'other@example.com', password: passwordHash, role: 'user' }
        );

        const userToken = jwt.sign({ id: userId, email: 'user@example.com', name: 'User', role: 'user' }, JWT_SECRET, { expiresIn: '1h' });
        const adminToken = jwt.sign({ id: '67a1b2c3d4e5f60718293a99', email: 'admin@example.com', name: 'Admin', role: 'admin' }, JWT_SECRET, { expiresIn: '1h' });

        // Cannot bypass article access with x-user-role header
        const bypassRes = await request(app)
            .post('/articles')
            .set('Authorization', `Bearer ${userToken}`)
            .set('x-user-role', 'admin')
            .send({ title: 'Hack', content: 'Body', authorId: 1 });
        expect(bypassRes.status).toBe(403);

        // Non-admin cannot create user or modify other user
        expect((await request(app)
            .post('/users')
            .set('Authorization', `Bearer ${userToken}`)
            .send({ name: 'New', age: 22, email: 'new@example.com', password: 'abc', role: 'admin' })).status).toBe(403);

        expect((await request(app)
            .put(`/users/${otherId}`)
            .set('Authorization', `Bearer ${userToken}`)
            .send({ name: 'Changed' })).status).toBe(403);

        expect((await request(app)
            .delete(`/users/${otherId}`)
            .set('Authorization', `Bearer ${userToken}`)).status).toBe(403);

        // User can update self, but cannot escalate own role
        expect((await request(app)
            .put(`/users/${userId}`)
            .set('Authorization', `Bearer ${userToken}`)
            .send({ role: 'admin' })).status).toBe(403);

        expect((await request(app)
            .put(`/users/${userId}`)
            .set('Authorization', `Bearer ${userToken}`)
            .send({ name: 'SelfUpdated' })).status).toBe(200);

        // Admin can create user and password is stored as bcrypt hash
        const adminCreate = await request(app)
            .post('/users')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({ name: 'CreatedByAdmin', age: 29, email: 'created@example.com', password: 'secret' });
        expect(adminCreate.status).toBe(201);
        const createdUser = store.find((u) => u.email === 'created@example.com');
        expect(createdUser.password).not.toBe('secret');
        expect(await bcrypt.compare('secret', createdUser.password)).toBe(true);
    });
});
