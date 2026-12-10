const getRoot = (req, res) => {
    const views = req.session?.views ?? 1;
    res.status(200).type('text/plain').send(`Get root route (session views: ${views})`);
};

export { getRoot };
