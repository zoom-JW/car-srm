import { PORT } from './src/data/data.mjs';
import { app } from './src/app.mjs';

const server = app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});

export { server, app };
