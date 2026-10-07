import express from 'express';
//import { getFiles, uploadFile } from '../middleware/upload.middlware.js';
// import { verifyToken } from '../middleware/auth.middleware.js';
import { login, register, users } from '../controllers/auth.controller.js';

const router = express.Router();

// router.get('/files', getFiles);
// router.post('/upload', verifyToken, uploadFile);
// router.get('/dashboard', verifyToken);

router.post('/login', login);
router.post('/register', register);
router.get('/users', users)

export default router;