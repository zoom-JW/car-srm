const parseBatchSize = (raw, fallback = 50) => {
    const parsed = Number(raw);
    if (!Number.isInteger(parsed) || parsed <= 0) {
        return fallback;
    }
    return Math.min(parsed, 500);
};

/**
 * Streams documents from a MongoDB cursor as NDJSON without buffering into an array.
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
            res.write(`${JSON.stringify(payload)}\n`);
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
