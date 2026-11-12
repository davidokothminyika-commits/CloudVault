import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import path from 'path';
import { testConnection } from './config/db.js';
import { startTrashCleanupJob } from './jobs/trashCleanUp.job.js';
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

    app.use('/uploads/avatar', express.static(path.join(import.meta.dirname, 'uploads', 'avatar')));
    app.use(express.static(publicDir));



    // 1. Define your pages and their protection level
    const publicPages = [
        { route: '/', filename: '/index.html' },
        { route: '/upload', filename: 'upload.html' },
        { route: '/login', filename: '/pages/auth/login.html' },
        { route: '/register', filename: '/pages/auth/register.html' },
        { route: '/reset', filename: '/pages/auth/resetpassword.html' },
        { route: '/reset-password', filename: '/pages/auth/resetpassword.html' },
        { route: '/forgot-password', filename: '/pages/auth/forgot-password.html' },

    ];

    const protectedPages = [
        { route: '/dashboard', filename: 'dashboard.html' },
        { route: '/profile', filename: '/pages/profile.html' },
        { route: '/files', filename: 'files.html' },
        { route: '/admin', filename: '/admin-dashboard.html' }
    ];

    publicPages.forEach(({ route, filename }) => {
        app.get(route, (req, res) => {
            const cleanFilename = filename.startsWith('/') ? filename.substring(1) : filename;
            const absolutePath = path.resolve(publicDir, cleanFilename);

            res.sendFile(absolutePath);
        });
    });

    protectedPages.forEach(({ route, filename }) => {
        app.get(route, verifyToken, (req, res) => {
            const cleanFilename = filename.startsWith('/') ? filename.substring(1) : filename;
            const absolutePath = path.resolve(publicDir, cleanFilename);

            res.sendFile(absolutePath);
        });

    });
    // publicPages.forEach(({ route, filename }) => {
    //     // if (protecteed) {verifyToken
    //     //     // Protected routes run through requireAuth first
    //     //     app.get(route, verifyToken, (req, res) => {
    //     //         res.sendFile(path.join(publicDir, filename));
    //     //     });
    //     // } else {
    //     // Public routes are served directly
    //     app.get(route, (req, res) => {
    //         res.sendFile(path.join(publicDir, filename));
    //     });
    // }
    // });

    app.use((req, res) => {
        res.sendFile(path.join(import.meta.dirname, '..', 'public/404.html'));
    })

    startTrashCleanupJob();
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