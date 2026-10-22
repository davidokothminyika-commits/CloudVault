import { Router } from "express";
import { createProfile, getProfile } from "../controllers/profiles.Controller.js";
import { verifyToken } from "../middleware/auth.middleware.js";
import { uploadAvatar } from "../middleware/upload.middlware.js";

const router = Router();

router.post("/me", verifyToken, createProfile);
router.get("/me1", verifyToken, getProfile);
router.post("/create", verifyToken, uploadAvatar, createProfile);

export default router;