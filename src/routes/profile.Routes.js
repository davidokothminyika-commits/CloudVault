import { Router } from "express";
import { getProfile } from "../controllers/profiles.Controller.js";
import { verifyToken } from "../middleware/auth.middleware.js";

const router = Router();

router.get("/me", verifyToken, getProfile);

export default router;