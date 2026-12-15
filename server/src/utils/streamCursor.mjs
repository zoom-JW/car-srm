const parseBatchSize = (raw, fallback = 50) => {
    const parsed = Number(raw);
    if (!Number.isInteger(parsed) || parsed <= 0) {
        return fallback;
    }
    return Math.min(parsed, 500);
};

const waitForDrain = (res) =>
    new Promise((resolve, reject) => {
        if (res.destroyed || res.writableEnded) {
            return resolve();
        }

        const cleanup = () => {
            res.off('drain', onDrain);
            res.off('close', onClose);
            res.off('error', onError);
        };

        const onDrain = () => {
            cleanup();
            resolve();
        };

        const onClose = () => {
            cleanup();
            resolve();
        };

        const onError = (err) => {
            cleanup();
            reject(err);
        };

        res.once('drain', onDrain);
        res.once('close', onClose);
        res.once('error', onError);
    });

/**
 * Streams documents from a MongoDB cursor as NDJSON with backpressure support.
 */
const streamCursorAsNdjson = async (res, cursor, transform = (doc) => doc) => {
    res.status(200);
    res.setHeader('Content-Type', 'application/x-ndjson; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache');

    try {
        for await (const doc of cursor) {
            if (res.destroyed || res.writableEnded) {
                break;
            }
            const payload = transform(doc);
            const canContinue = res.write(`${JSON.stringify(payload)}\n`);
            if (!canContinue) {
                await waitForDrain(res);
            }
        }
        if (!res.writableEnded) {
            res.end();
        }
    } finally {
        if (typeof cursor?.close === 'function') {
            await cursor.close();
        }
    }
};

export { parseBatchSize, streamCursorAsNdjson };
