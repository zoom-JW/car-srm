const validateNumericId = (paramName) => (req, res, next) => {
    const value = req.params[paramName] ?? req.params.id;

    if (!value || !/^\d+$/.test(String(value))) {
        return res
            .status(400)
            .type('text/plain')
            .send(`Invalid ${paramName}: must be a positive integer`);
    }

    next();
};
const validateUser = {
    validateCreateUser: (req, res, next) => {
        const { name, age, email } = req.body || {};

        if (!name || typeof name !== 'string' || !name.trim()) {
            return res.status(400).type('text/plain').send('Validation error: name is required');
        }

        const numericAge = Number(age);
        if (age === undefined || age === null || Number.isNaN(numericAge) || numericAge <= 0) {
            return res.status(400).type('text/plain').send('Validation error: age must be a positive number');
        }

        if (!email || typeof email !== 'string' || !email.includes('@')) {
            return res.status(400).type('text/plain').send('Validation error: valid email is required');
        }

        next();
    },
    validateUpdateUser: (req, res, next) => {
        const { name, age, email } = req.body || {};

        if (name !== undefined && (typeof name !== 'string' || !name.trim())) {
            return res.status(400).type('text/plain').send('Validation error: name must be a non-empty string');
        }

        if (age !== undefined) {
            const numericAge = Number(age);
            if (Number.isNaN(numericAge) || numericAge <= 0) {
                return res.status(400).type('text/plain').send('Validation error: age must be a positive number');
            }
        }

        if (email !== undefined && (typeof email !== 'string' || !email.includes('@'))) {
            return res.status(400).type('text/plain').send('Validation error: email must be valid');
        }

        next();
    },


}
const validateArticle = {

    validateCreateArticle: (req, res, next) => {
        const { title, content, authorId } = req.body || {};

        if (!title || typeof title !== 'string' || !title.trim()) {
            return res.status(400).type('text/plain').send('Validation error: title is required');
        }

        if (!content || typeof content !== 'string' || !content.trim()) {
            return res.status(400).type('text/plain').send('Validation error: content is required');
        }

        if (!authorId || !/^\d+$/.test(String(authorId))) {
            return res.status(400).type('text/plain').send('Validation error: authorId must be a positive integer');
        }

        next();
    },

    validateUpdateArticle: (req, res, next) => {
        const { title, content, authorId } = req.body || {};

        if (title !== undefined && (typeof title !== 'string' || !title.trim())) {
            return res.status(400).type('text/plain').send('Validation error: title must be a non-empty string');
        }

        if (content !== undefined && (typeof content !== 'string' || !content.trim())) {
            return res.status(400).type('text/plain').send('Validation error: content must be a non-empty string');
        }

        if (authorId !== undefined && !/^\d+$/.test(String(authorId))) {
            return res.status(400).type('text/plain').send('Validation error: authorId must be a positive integer');
        }

        next();
    }

}
export {
    validateNumericId, validateUser, validateArticle
}