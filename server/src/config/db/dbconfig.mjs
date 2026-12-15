
const dbConfig = {
    uri: process.env.MONGODB_URI || process.env.DB_URI || '',
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || '27017',
    name: process.env.DB_NAME || 'user_test',
    user: process.env.DB_USER || 'user_test',
    password: process.env.DB_PASSWORD || 'p@sswOrd'
};



export { dbConfig };
