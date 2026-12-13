import { Router } from 'express';
import { articleControllers, articleIdControllers } from '../controllers/articleController.mjs';
import { verifyJwtCookie } from '../middlewares/jwtAuthMid.mjs';
import { checkArticleAccess } from '../middlewares/articleAccessMid.mjs';
import { validateArticle, validateObjectId } from '../middlewares/validation.mjs';

const router = Router();
const {
    getArticles,
    getArticlesWithProjection,
    streamArticles,
    getArticleStats,
    createArticle,
    createManyArticles,
    updateManyArticles,
    deleteManyArticles
} = articleControllers;
const {
    getArticleById,
    putArticleById,
    replaceArticleById,
    deleteArticleById
} = articleIdControllers;
const {
    validateCreateArticle,
    validateCreateManyArticles,
    validateUpdateArticle,
    validateUpdateManyArticles,
    validateDeleteManyArticles
} = validateArticle;

router.get('/projection', getArticlesWithProjection);
router.get('/stream', streamArticles);
router.get('/stats', getArticleStats);

router.post('/many', verifyJwtCookie, checkArticleAccess, validateCreateManyArticles, createManyArticles);
router.route('/many')
    .patch(verifyJwtCookie, checkArticleAccess, validateUpdateManyArticles, updateManyArticles)
    .put(verifyJwtCookie, checkArticleAccess, validateUpdateManyArticles, updateManyArticles)
    .delete(verifyJwtCookie, checkArticleAccess, validateDeleteManyArticles, deleteManyArticles);

router.route('/')
    .get(getArticles)
    .post(verifyJwtCookie, checkArticleAccess, validateCreateArticle, createArticle);

router.put(
    '/:articleId/replace',
    validateObjectId('articleId'),
    verifyJwtCookie,
    checkArticleAccess,
    validateCreateArticle,
    replaceArticleById
);

router.route('/:articleId')
    .all(validateObjectId('articleId'))
    .get(getArticleById)
    .put(verifyJwtCookie, checkArticleAccess, validateUpdateArticle, putArticleById)
    .patch(verifyJwtCookie, checkArticleAccess, validateUpdateArticle, putArticleById)
    .delete(verifyJwtCookie, checkArticleAccess, deleteArticleById);

export default router;
