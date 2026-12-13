import { Router } from 'express';
import {
    getDbOverview,
    getDbUsers,
    getDbArticles,
    streamDbUsers,
    getDbStats
} from '../controllers/dbController.mjs';

const dbRouter = Router();

dbRouter.get('/', getDbOverview);
dbRouter.get('/users', getDbUsers);
dbRouter.get('/users/stream', streamDbUsers);
dbRouter.get('/articles', getDbArticles);
dbRouter.get('/stats', getDbStats);

export default dbRouter;
