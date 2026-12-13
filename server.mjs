import 'dotenv/config';
import { app } from './src/app.mjs';
import { connectDB } from './src/config/db/dbconnection.mjs';


const PORT = process.env.PORT || 3000;

const server = async () => {
    try {
        await connectDB()
        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });
    } catch (error) {
        console.error('Failed to start server:', error);
        process.exit(1);
    }
}

server()


