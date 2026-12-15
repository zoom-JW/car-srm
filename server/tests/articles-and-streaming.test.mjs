import { describe, it, expect, beforeEach, vi } from 'vitest';
import { EventEmitter } from 'node:events';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import { app } from '../src/app.mjs';
import { articleModel, Article } from '../src/models/articleModel.mjs';
import { User } from '../src/models/userModel.mjs';
import { JWT_SECRET } from '../src/middlewares/jwtAuthMid.mjs';
import { streamCursorAsNdjson } from '../src/utils/streamCursor.mjs';
import { errorHandler } from '../src/middlewares/errorMid.mjs';

const adminToken = jwt.sign(
    { id: '67a1b2c3d4e5f60718293a4a', email: 'admin@example.com', name: 'Admin', role: 'admin' },
    JWT_SECRET,
    { expiresIn: '1h' }
);

describe('Articles Validation, CRUD, Mongoose, Streaming & Error Handling', () => {
    beforeEach(() => {
        vi.restoreAllMocks();
    });

    it('registers Mongoose indexes on User and Article schemas', () => {
        expect(User.schema.indexes().length).toBeGreaterThanOrEqual(2);
        expect(Article.schema.indexes().length).toBeGreaterThanOrEqual(3);
    });

    it('rejects invalid published string and invalid updateMany fields with 400', async () => {
        const badCreate = await request(app)
            .post('/articles')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({ title: 'T', content: 'C', authorId: 1, published: 'false' });
        expect(badCreate.status).toBe(400);

        const badUpdateManyType = await request(app)
            .patch('/articles/many')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({ filter: { category: 'news' }, update: { content: 123 } });
        expect(badUpdateManyType.status).toBe(400);

        const badUpdateManyField = await request(app)
            .patch('/articles/many')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({ filter: { category: 'news' }, update: { hacked: true } });
        expect(badUpdateManyField.status).toBe(400);
    });

    it('executes article CRUD operations via articleModel', async () => {
        const id = '67a1b2c3d4e5f60718293a4b';
        const createdAt = new Date('2026-01-01T00:00:00Z');

        vi.spyOn(articleModel, 'insertOne').mockResolvedValue({
            result: { acknowledged: true, insertedId: id },
            article: { id, title: 'One', content: 'Body', authorId: 1, category: 'tech', published: false, createdAt }
        });
        vi.spyOn(articleModel, 'insertMany').mockResolvedValue({
            result: { acknowledged: true, insertedCount: 2, insertedIds: { 0: 'id1', 1: 'id2' } },
            articles: [{ id: 'id1', title: 'A' }, { id: 'id2', title: 'B' }]
        });
        vi.spyOn(articleModel, 'updateOne').mockResolvedValue({
            result: { matchedCount: 1, modifiedCount: 1 },
            article: { id, title: 'Updated' }
        });
        vi.spyOn(articleModel, 'updateMany').mockResolvedValue({ matchedCount: 2, modifiedCount: 2 });
        vi.spyOn(articleModel, 'replaceOne').mockResolvedValue({
            result: { matchedCount: 1, modifiedCount: 1 },
            article: { id, title: 'Replaced', createdAt }
        });
        vi.spyOn(articleModel, 'deleteOne').mockResolvedValue({ deletedCount: 1 });
        vi.spyOn(articleModel, 'deleteMany').mockResolvedValue({ deletedCount: 2 });

        const createRes = await request(app)
            .post('/articles')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({ title: 'One', content: 'Body', authorId: 1, category: 'tech', published: false });
        expect(createRes.status).toBe(201);
        expect(createRes.body.article.published).toBe(false);

        const manyRes = await request(app)
            .post('/articles/many')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({ articles: [{ title: 'A', content: 'C1', authorId: 1 }, { title: 'B', content: 'C2', authorId: 1 }] });
        expect(manyRes.status).toBe(201);
        expect(manyRes.body.insertedCount).toBe(2);

        const updOneRes = await request(app)
            .patch(`/articles/${id}`)
            .set('Authorization', `Bearer ${adminToken}`)
            .send({ title: 'Updated' });
        expect(updOneRes.status).toBe(200);
        expect(updOneRes.body.modifiedCount).toBe(1);

        const updManyRes = await request(app)
            .patch('/articles/many')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({ filter: { category: 'tech' }, update: { published: true } });
        expect(updManyRes.status).toBe(200);
        expect(updManyRes.body.modifiedCount).toBe(2);

        const repRes = await request(app)
            .put(`/articles/${id}/replace`)
            .set('Authorization', `Bearer ${adminToken}`)
            .send({ title: 'Replaced', content: 'New body', authorId: 1 });
        expect(repRes.status).toBe(200);
        expect(repRes.body.article.createdAt).toBe(createdAt.toISOString());

        const delOneRes = await request(app)
            .delete(`/articles/${id}`)
            .set('Authorization', `Bearer ${adminToken}`);
        expect(delOneRes.status).toBe(200);
        expect(delOneRes.body.deletedCount).toBe(1);

        const delManyRes = await request(app)
            .delete('/articles/many')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({ filter: { category: 'tech' } });
        expect(delManyRes.status).toBe(200);
        expect(delManyRes.body.deletedCount).toBe(2);
    });

    it('handles backpressure in streamCursorAsNdjson and delegates headersSent errors', async () => {
        const events = [];
        class MockRes extends EventEmitter {
            constructor() {
                super();
                this.headers = {};
                this.writableEnded = false;
                this.destroyed = false;
                this.writeCount = 0;
            }
            status(code) { this.statusCode = code; return this; }
            setHeader(k, v) { this.headers[k] = v; }
            write() {
                this.writeCount += 1;
                events.push(`write:${this.writeCount}`);
                if (this.writeCount === 1) {
                    setTimeout(() => {
                        events.push('drain');
                        this.emit('drain');
                    }, 5);
                    return false;
                }
                return true;
            }
            end() { this.writableEnded = true; events.push('end'); }
        }

        const mockCursor = {
            async *[Symbol.asyncIterator]() {
                yield { id: 1 };
                yield { id: 2 };
            },
            async close() {
                events.push('close');
            }
        };

        await streamCursorAsNdjson(new MockRes(), mockCursor);
        expect(events).toEqual(['write:1', 'drain', 'write:2', 'end', 'close']);

        let forwarded = null;
        const err = new Error('After headers sent');
        errorHandler(err, {}, { headersSent: true }, (e) => { forwarded = e; });
        expect(forwarded).toBe(err);
    });
});
