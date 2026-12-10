import { Router } from "express";
import { articleControllers, articleIdControllers } from "../controllers/articleController.mjs";
import { verifyJwtCookie } from "../middlewares/jwtAuthMid.mjs";
import { checkArticleAccess } from "../middlewares/articleAccessMid.mjs";
import { validateArticle, validateNumericId } from "../middlewares/validation.mjs";

const router = Router();
const { getArticles, createArticle } = articleControllers;
const { getArticleById, putArticleById, deleteArticleById } = articleIdControllers;
const { validateCreateArticle, validateUpdateArticle } = validateArticle;

router.route('/')
    .get(getArticles)
    .post(verifyJwtCookie, checkArticleAccess, validateCreateArticle, createArticle);

router.route('/:articleId')
    .all(validateNumericId('articleId'))
    .get(getArticleById)
    .put(verifyJwtCookie, checkArticleAccess, validateUpdateArticle, putArticleById)
    .delete(verifyJwtCookie, checkArticleAccess, deleteArticleById);

export default router;
