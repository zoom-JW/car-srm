import { articleModel } from '../models/articleModel.mjs';

const formatArticle = (article) =>
    `ID: ${article.id} | Title: ${article.title} | Content: ${article.content} | AuthorID: ${article.authorId}`;

const articleControllers = {
    getArticles: (req, res, next) => {
        try {
            const articles = articleModel.getAll();
            res.status(200).render('articles/indexArticle.ejs', { articles, title: 'Список статей' });
        } catch (err) {
            next(err);
        }
    },

    createArticle: (req, res, next) => {
        try {
            const { title, content, authorId } = req.body;
            const created = articleModel.create({
                title: title.trim(),
                content: content.trim(),
                authorId: Number(authorId)
            });
            res.status(201).type('text/plain').send(`Article created -> ${formatArticle(created)}`);
        } catch (err) {
            next(err);
        }
    }
};

const articleIdControllers = {
    getArticleById: (req, res, next) => {
        try {
            const id = req.params.articleID || req.params.articleId || req.params.id;
            const article = articleModel.getById(id);
            if (!article) {
                return res.status(404).type('text/plain').send('Not Found');
            }
            res.status(200).render('articles/indexArticleId.ejs', { article, title: article.title });
        } catch (err) {
            next(err);
        }
    },

    putArticleById: (req, res, next) => {
        try {
            const id = req.params.articleID || req.params.articleId || req.params.id;
            const { title, content, authorId } = req.body;
            const updated = articleModel.update(id, {
                title: title !== undefined ? title.trim() : undefined,
                content: content !== undefined ? content.trim() : undefined,
                authorId: authorId !== undefined ? Number(authorId) : undefined
            });
            if (!updated) {
                return res.status(404).type('text/plain').send('Not Found');
            }
            res.status(200).type('text/plain').send(`Article updated -> ${formatArticle(updated)}`);
        } catch (err) {
            next(err);
        }
    },

    deleteArticleById: (req, res, next) => {
        try {
            const id = req.params.articleID || req.params.articleId || req.params.id;
            const deleted = articleModel.remove(id);
            if (!deleted) {
                return res.status(404).type('text/plain').send('Not Found');
            }
            res.status(204).send();
        } catch (err) {
            next(err);
        }
    }
};

export { articleControllers, articleIdControllers };
export default { ...articleControllers, ...articleIdControllers };
