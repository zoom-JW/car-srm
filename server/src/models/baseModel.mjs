
export const createCollectionModel = (collection) => ({
    getAll: () => collection,

    getById: (id) => collection.find((item) => String(item.id) === String(id)) || null,

    create: (fields) => {
        const nextId =
            collection.length > 0
                ? Math.max(...collection.map((item) => Number(item.id) || 0)) + 1
                : 1;
        const created = { id: nextId, ...fields };
        collection.push(created);
        return created;
    },

    update: (id, fields) => {
        const index = collection.findIndex((item) => String(item.id) === String(id));
        if (index === -1) {
            return null;
        }

        const definedUpdates = Object.fromEntries(
            Object.entries(fields).filter(([, value]) => value !== undefined)
        );
        collection[index] = { ...collection[index], ...definedUpdates };
        return collection[index];
    },

    remove: (id) => {
        const index = collection.findIndex((item) => String(item.id) === String(id));
        if (index === -1) {
            return false;
        }

        collection.splice(index, 1);
        return true;
    }
});
