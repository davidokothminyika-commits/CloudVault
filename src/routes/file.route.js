import express from 'express';
import { deleteFile, downloadFile, listTrash, myFile, myFiles, renameFile, restoreTrash, trashFile, upload1File } from '../controllers/file.controller.js';
import { verifyToken } from '../middleware/auth.middleware.js';
import { uploadFile } from '../middleware/upload.middleware.js';

const router = express.Router();

router.post('/files/single', verifyToken,uploadFile, upload1File);
router.delete('/files/:id/trash', verifyToken, trashFile);///trash
router.delete('/files/:id/delete', verifyToken, deleteFile);
router.get('/files/trash', verifyToken, listTrash);
router.get('/files', verifyToken, myFiles);
router.get('/file/:id', verifyToken, myFile);
router.get('/files/:id/download/', verifyToken, downloadFile);
router.patch('/files/:id', verifyToken, renameFile);
router.patch('/files/:id/restore', verifyToken, restoreTrash);

export default router;