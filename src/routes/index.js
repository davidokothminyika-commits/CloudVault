import express from 'express';
//import { getFiles, uploadFile } from '../middleware/upload.middlware.js';
// import { verifyToken } from '../middleware/auth.middleware.js';
import { login, register } from '../controllers/auth.controller.js';
import { logout } from '../controllers/logout.controller.js';
import { resetPassword, validateCode, validateEmail } from '../controllers/passwordReset.controller.js';
import { user, users } from '../controllers/users.controller.js';
import { verifyToken } from '../middleware/auth.middleware.js';
import file from './file.route.js';
import payments from './payments.routes.js';
import plans from './plans.route.js';
import profileRoute from './profile.Routes.js';
import { refreshAccessToken } from './refreshToken.route.js';
const router = express.Router();

// router.get('/files', getFiles);
// router.post('/upload', verifyToken, uploadFile);
// router.get('/dashboard', verifyToken);
/// anything through the route starts with auth

router.post('/auth/login', login);
router.post('/auth/register', register);
router.get('/users', users);
router.post('/users/username/:username', user);
router.post('/auth/refresh', refreshAccessToken);
router.use("/profile", verifyToken, profileRoute);
// router.use("/profile", verifyToken, verifyRole('admin'), profileRoute);  ////how to protect a route by restricting only certain users
router.post("/auth/logout", logout);
router.post('/auth/forgotPassword', validateEmail);
router.post('/auth/validatecode', validateCode);
router.post('/auth/reset-password', resetPassword);
router.use(file);
router.use(plans);
router.use(payments);

export default router;