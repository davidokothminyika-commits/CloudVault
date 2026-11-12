
import {
    completeMockPayment,
    createMockPayment,
    failMockPayment,
    getUserPaymentHistory
} from "../services/payments.service.js";

const getUserId = (req) =>
    req.user?.id ??
    req.user?.Id ??
    req.user?.userid ??
    req.user?.userId;

export const checkout = async (req, res) => {
    try {
        const userId = getUserId(req);
        const { planSlug, billingCycle } = req.body;

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Authentication required"
            });
        }

        const payment = await createMockPayment({
            userId,
            planSlug,
            billingCycle
        });

        return res.status(201).json({
            success: true,
            message: "Mock payment created",
            payment
        });

    } catch (error) {
        console.error("Checkout error:", error);

        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode
                ? error.message
                : "Unable to create payment"
        });
    }
};


export const completePayment = async (req, res) => {
    try {
        const userId = getUserId(req);
        const paymentId = req.params.id;

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Authentication required"
            });
        }

        if (!/^[1-9]\d*$/.test(paymentId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid payment ID"
            });
        }

        const result = await completeMockPayment({
            paymentId,
            userId
        });

        return res.status(200).json({
            success: true,
            ...result
        });

    } catch (error) {
        console.error("Complete payment error:", error);

        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode
                ? error.message
                : "Unable to complete payment"
        });
    }
};


export const failPayment = async (req, res) => {
    try {
        const userId = getUserId(req);
        const paymentId = req.params.id;

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Authentication required"
            });
        }

        if (!/^[1-9]\d*$/.test(paymentId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid payment ID"
            });
        }

        const result = await failMockPayment({
            paymentId,
            userId
        });

        return res.status(200).json({
            success: true,
            ...result
        });

    } catch (error) {
        console.error("Fail payment error:", error);

        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode
                ? error.message
                : "Unable to update payment"
        });
    }
};


export const paymentHistory = async (req, res) => {
    try {
        const userId = getUserId(req);

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Authentication required"
            });
        }

        const payments = await getUserPaymentHistory(userId);

        return res.status(200).json({
            success: true,
            count: payments.length,
            payments
        });

    } catch (error) {
        console.error("Payment history error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve payment history"
        });
    }
};
