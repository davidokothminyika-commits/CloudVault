import express from "express";
import { verifyToken } from "../middleware/verifyToken.js";

import {
    checkout,
    completePayment,
    failPayment,
    paymentHistory
} from "../controllers/paymentsController.js";

const router = express.Router();

// All payment operations require authentication.
router.use(verifyToken);

// Payment history is available in development and production.
router.get("/history", paymentHistory);

// Mock payment operations are development-only.
const mockOnly = (req, res, next) => {
    if (process.env.NODE_ENV === "production") {
        return res.status(404).json({
            success: false,
            message: "Route not found"
        });
    }

    next();
};

router.post("/mock/checkout", mockOnly, checkout);
router.post("/mock/:id/complete", mockOnly, completePayment);
router.post("/mock/:id/fail", mockOnly, failPayment);

export default router;

