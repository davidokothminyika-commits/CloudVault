import { Router } from "express";
import { createProfile } from "../controllers/profiles.Controller.js";
import { verifyToken } from "../middleware/auth.middleware.js";
import { uploadAvatar } from "../middleware/upload.middlware.js";

const router = Router();

router.get("/me", verifyToken, createProfile);
router.post("/create", verifyToken, uploadAvatar, createProfile);

export default router;