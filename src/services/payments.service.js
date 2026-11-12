
import { randomBytes } from "crypto";
import pool from "../config/db.js";

class PaymentError extends Error {
    constructor(message, statusCode = 400) {
        super(message);
        this.statusCode = statusCode;
    }
}

// Create a pending payment using the price stored in the database.
export const createMockPayment = async ({
    userId,
    planSlug,
    billingCycle
}) => {
    if (!["monthly", "yearly"].includes(billingCycle)) {
        throw new PaymentError("Invalid billing cycle");
    }

    const [plans] = await pool.query(
        `SELECT id, name, slug, monthly_price, yearly_price, currency
            FROM plans
            WHERE slug = ? AND is_active = TRUE
            LIMIT 1`,
        [planSlug]
    );

    if (!plans.length) {
        throw new PaymentError("Plan not found", 404);
    }

    const plan = plans[0];

    // Free subscriptions do not require a payment.
    if (plan.slug === "free") {
        throw new PaymentError(
            "The Free plan does not require checkout"
        );
    }

    const price = billingCycle === "monthly"
        ? plan.monthly_price
        : plan.yearly_price;

    if (price === null || price === undefined) {
        throw new PaymentError(
            "Pricing has not yet been configured for this plan",
            409
        );
    }

    if (!Number.isFinite(Number(price)) || Number(price) <= 0) {
        throw new PaymentError("Invalid plan pricing", 409);
    }

    const transactionReference =
        `CV-MOCK-${randomBytes(8).toString("hex").toUpperCase()}`;

    const [result] = await pool.query(
        `INSERT INTO payments (
            user_id,
            plan_id,
            amount,
            currency,
            billing_cycle,
            payment_method,
            transaction_reference,
            status
        )
        VALUES (?, ?, ?, ?, ?, 'mock', ?, 'pending')`,
        [
            userId,
            plan.id,
            price,
            plan.currency,
            billingCycle,
            transactionReference
        ]
    );

    return {
        paymentId: result.insertId,
        transactionReference,
        plan: plan.name,
        amount: price,
        currency: plan.currency,
        billingCycle,
        status: "pending"
    };
};


// Complete a mock payment successfully and activate the subscription.
export const completeMockPayment = async ({ paymentId, userId }) => {
    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        const [payments] = await connection.query(
            `SELECT
                id,
                user_id,
                plan_id,
                billing_cycle,
                status,
                amount,
                currency
             FROM payments
             WHERE id = ? AND user_id = ?
             FOR UPDATE`,
            [paymentId, userId]
        );

        if (!payments.length) {
            throw new PaymentError("Payment not found", 404);
        }

        const payment = payments[0];

        // Make the operation idempotent.
        if (payment.status === "successful") {
            await connection.commit();

            return {
                alreadyProcessed: true,
                message: "Payment was already completed"
            };
        }

        if (payment.status !== "pending") {
            throw new PaymentError(
                "Only pending payments can be completed",
                409
            );
        }

        // End the user's existing active subscription.
        await connection.query(
            `UPDATE subscriptions
             SET status = 'expired',
                 expires_at = CURRENT_TIMESTAMP
             WHERE user_id = ? AND status = 'active'`,
            [userId]
        );

        // Calculate the new subscription expiry date in MySQL.
        const expiryExpression =
            payment.billing_cycle === "monthly"
                ? "DATE_ADD(CURRENT_TIMESTAMP, INTERVAL 1 MONTH)"
                : "DATE_ADD(CURRENT_TIMESTAMP, INTERVAL 1 YEAR)";

        await connection.query(
            `INSERT INTO subscriptions (
                user_id,
                plan_id,
                billing_cycle,
                status,
                starts_at,
                expires_at
            )
            VALUES (
                ?, ?, ?, 'active',
                CURRENT_TIMESTAMP,
                ${expiryExpression}
            )`,
            [
                userId,
                payment.plan_id,
                payment.billing_cycle
            ]
        );

        await connection.query(
            `UPDATE payments
             SET status = 'successful'
             WHERE id = ? AND user_id = ?`,
            [paymentId, userId]
        );

        await connection.commit();

        return {
            alreadyProcessed: false,
            message: "Mock payment completed and subscription activated"
        };

    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
};


// Simulate a failed payment.
export const failMockPayment = async ({ paymentId, userId }) => {
    const [result] = await pool.query(
        `UPDATE payments
        SET status = 'failed'
        WHERE id = ?
            AND user_id = ?
            AND status = 'pending'`,
        [paymentId, userId]
    );

    if (result.affectedRows === 0) {
        const [payments] = await pool.query(
            `SELECT status
            FROM payments
            WHERE id = ? AND user_id = ?`,
            [paymentId, userId]
        );

        if (!payments.length) {
            throw new PaymentError("Payment not found", 404);
        }

        throw new PaymentError(
            "Only pending payments can be marked as failed",
            409
        );
    }

    return {
        message: "Mock payment marked as failed"
    };
};


// Retrieve the authenticated user's payment history.
export const getUserPaymentHistory = async (userId) => {
    const [payments] = await pool.query(
        `SELECT
            payments.id,
            payments.amount,
            payments.currency,
            payments.billing_cycle,
            payments.payment_method,
            payments.transaction_reference,
            payments.status,
            payments.created_at,
            plans.name AS plan_name,
            plans.slug AS plan_slug
        FROM payments
        INNER JOIN plans ON plans.id = payments.plan_id
        WHERE payments.user_id = ?
        ORDER BY payments.created_at DESC`,
        [userId]
    );

    return payments;
};
