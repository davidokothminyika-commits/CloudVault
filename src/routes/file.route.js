import express from 'express';
import { uploadFile } from '../controllers/file.controller.js';
import { verifyToken } from '../middleware/auth.middleware.js';

const router = express.Router();

router.post('/files/single', verifyToken, uploadFile);

export default router;