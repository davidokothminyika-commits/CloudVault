import express from 'express';
//import { getFiles, uploadFile } from '../middleware/upload.middlware.js';
// import { verifyToken } from '../middleware/auth.middleware.js';
import { login, register } from '../controllers/auth.controller.js';
import { logout } from '../controllers/logout.controller.js';
import { resetPassword, validateCode, validateEmail } from '../controllers/passwordReset.controller.js';
import { user, users } from '../controllers/users.controller.js';
import profileRoute from './profile.Routes.js';
import { refreshAccessToken } from './refreshToken.route.js';
const router = express.Router();

// router.get('/files', getFiles);
// router.post('/upload', verifyToken, uploadFile);
// router.get('/dashboard', verifyToken);
/// anything through the route starts with auth

router.post('/login', login);
router.post('/register', register);
router.get('/users', users);
router.post('/users/username/:username', user);
router.post('/refresh', refreshAccessToken);
router.use("/profile", profileRoute);
router.post("/logout", logout);
router.post('/forgotPassword', validateEmail);
router.post('/validatecode', validateCode);
router.post('/reset-password', resetPassword);

export default router;