import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import path from 'path';
import { testConnection } from './config/db.js';
import { verifyToken } from './middleware/auth.middleware.js';
import apiRoutes from './routes/index.js';


// db.connect((err) => {
//     if (err) throw err;
//     console.log("Database connected successfully");
// });
const PORT = process.env.PORT || 3000;
const host = process.env.HOST || 'localhost';
const dbName = process.env.DB_NAME || 'uploadFiles';
const appName = process.env.APP_NAME || 'Upload File App';
async function startServer() {
    try {
        await testConnection();
        console.log(`[db] Connected to ${dbName} at ${host}:${PORT}`);
    } catch (error) {
        console.error('[db] Connection failed:', error.message);
        console.error('     Check your .env settings and that the MySQL server is running.');
        process.exit(1);
    }

    const app = express();
    app.use(express.json());

    app.use(cors({
        origin: true,
        credentials: true
    }));

    app.use(cookieParser(process.env.COOKIE_SECRET));

    app.use('/api', apiRoutes);

    const environment = process.env.NODE_ENV || 'development';
    const publicDir = path.join(import.meta.dirname, '..', 'public');

    app.use(express.static(publicDir));



    const protecteed = false;
    // 1. Define your pages and their protection level
    const pages = [
        { route: '/', filename: 'index.html', protecteed: false },
        { route: '/dashboard', filename: 'dashboard.html', protecteed: true },
        { route: '/upload', filename: 'upload.html', protecteed: true },
        { route: '/files', filename: 'files.html', protecteed: true },
        { route: '/login', filename: '/pages/auth/login.html', protecteed: false },
        { route: '/register', filename: '/pages/auth/register.html', protecteed: false }
    ];

    // 2. Loop through and dynamically apply the protection middleware
    pages.forEach(({ route, filename, protecteed }) => {
        if (protecteed) {
            // Protected routes run through requireAuth first
            app.get(route, verifyToken, (req, res) => {
                res.sendFile(path.join(publicDir, filename));
            });
        } else {
            // Public routes are served directly
            app.get(route, (req, res) => {
                res.sendFile(path.join(publicDir, filename));
            });
        }
    });

    const server = app.listen(PORT, () => {
        console.log('');
        console.log('  ' + appName);
        console.log('  ----------------------------------------------');
        console.log(` Environment : ${environment}`);
        console.log(` Sever     : http://localhost:${PORT}`);
        console.log(` Mail        : ${process.env.MAIL_ENABLED === 'true' ? 'SMTP enabled' : 'console only (development)'}`);
        console.log('  ----------------------------------------------');
        console.log('');

    });

}

startServer();