import { Router } from "express";
import { getProfile, updateProfile } from "../controllers/profiles.Controller.js";
import { verifyToken } from "../middleware/auth.middleware.js";
import { uploadAvatar } from "../middleware/upload.middlware.js";

const router = Router();

router.get("/me", verifyToken, getProfile);
router.post("/update", verifyToken, uploadAvatar, updateProfile);

export default router;