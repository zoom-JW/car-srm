
const themeMid = (req, res, next) => {
    res.locals.theme = req.cookies?.theme === 'dark' ? 'dark' : 'light';
    next();
}
export { themeMid }