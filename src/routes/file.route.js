import express from 'express';
import { addFavourite, deleteFile, downloadFile, listFavourite, listTrash, myFile, myFiles, removeFavourite, renameFile, restoreTrash, trashFile, upload1File } from '../controllers/file.controller.js';
import { verifyToken } from '../middleware/auth.middleware.js';
import { errorHandler } from '../middleware/errorHandler.middleware.js';
import { uploadAudio, uploadFile, uploadImg, uploadVideo, uploadZip } from '../middleware/upload.middleware.js';

const router = express.Router();

router.post('/files/file', verifyToken, uploadFile, upload1File);///files upload
router.post('/files/audio', verifyToken, uploadAudio, upload1File);
router.post('/files/image', verifyToken, uploadImg, upload1File);
router.post('/files/zip', verifyToken, uploadZip, upload1File);
router.post('/files/video', verifyToken, uploadVideo, upload1File);

router.delete('/files/:id/trash', verifyToken, trashFile);///trash
router.delete('/files/:id/delete', verifyToken, deleteFile);
router.get('/files/trash', verifyToken, listTrash);
router.patch('/files/:id/restore', verifyToken, restoreTrash);

router.get('/files', verifyToken, myFiles);///file listing
router.get('/file/:id', verifyToken, myFile);
router.get('/files/:id/download/', verifyToken, downloadFile);

router.patch('/files/:id', verifyToken, renameFile);

router.patch('/files/:id/favourite', verifyToken, addFavourite);///favourites
router.delete('/files/:id/favourite', verifyToken, removeFavourite);
router.get('/files/favourite', verifyToken, listFavourite);

router.use(errorHandler);
export default router;