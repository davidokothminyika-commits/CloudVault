import express from 'express';
import { deleteFile, upload1File } from '../controllers/file.controller.js';
import { verifyToken } from '../middleware/auth.middleware.js';
import { uploadFile } from '../middleware/upload.middleware.js';

const router = express.Router();

router.post('/files/single', verifyToken,uploadFile, upload1File);
router.delete('/files/id/:id', verifyToken, deleteFile);

export default router;