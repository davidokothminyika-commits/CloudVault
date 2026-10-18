import bcrypt from "bcrypt";
import { validate } from "deep-email-validator";
import jwt from "jsonwebtoken";
import { createHash, randomInt, timingSafeEqual } from "node:crypto";
import db from "../config/db.js";
import { forgotPassToken } from "./generateToken.controller.js";

const resetCookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 15 * 60 * 1000
};

const hashCode = (code) => createHash("sha256").update(code).digest("hex");
const hashToken = (token) => createHash("sha256").update(token).digest("hex");

export const validateEmail = async (req, res) => {
    const email = typeof req.body?.email === "string" ? req.body.email.trim() : "";

    if (!email) {
        return res.status(400).json({
            success: false,
            message: "Email is required"
        });
    }

    const responseMessage = "If the email exists, a reset code has been sent.";

    try {
        const emailCheck = await validate({
            email,
            validateRegex: true,
            validateTypo: true,
            validateDisposable: true,
            validateMx: true,
            validateSMTP: false
        });

        if (!emailCheck.valid) {
            return res.status(200).json({ success: true, message: responseMessage });
        }

        const [rows] = await db.query(
            "SELECT id, username, email, role FROM users WHERE email = ?",
            [email]
        );
        const user = rows[0];

        if (!user) {
            return res.status(200).json({ success: true, message: responseMessage });
        }

        if (process.env.NODE_ENV === "production") {
            console.error("Password reset email delivery is not configured.");
            return res.status(503).json({
                success: false,
                message: "Password reset email delivery is not configured."
            });
        }

        const verificationCode = randomInt(0, 1_000_000).toString().padStart(6, "0");
        console.log(verificationCode);
        const codeHash = hashCode(verificationCode);
        const forgotToken = forgotPassToken(user);

        await db.query(
            `INSERT INTO password_resets
                (user_id, token_hash, codehash, expires_at)
             VALUES (?, ?, ?, DATE_ADD(UTC_TIMESTAMP(), INTERVAL 15 MINUTE))`,
            [user.id, hashToken(forgotToken), codeHash]
        );

        res.cookie("forgotPasstoken", forgotToken, resetCookieOptions);

        return res.status(200).json({
            success: true,
            message: responseMessage,
            developmentCode: verificationCode
        });
    } catch (error) {
        console.error("Password reset request failed:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to request a password reset right now."
        });
    }
};

export const validateCode = async (req, res) => {
    const code = typeof req.body?.code === "string" ? req.body.code.trim() : "";
    const token = req.cookies?.forgotPasstoken;

    if (!/^\d{6}$/.test(code)) {
        return res.status(400).json({
            success: false,
            valid: false,
            message: "Enter the 6-digit reset code."
        });
    }

    if (!token) {
        return res.status(401).json({
            success: false,
            valid: false,
            message: "Your reset request has expired. Request a new code."
        });
    }

    let decoded;
    try {
        decoded = jwt.verify(token, process.env.JWT_RESET_PASS);
    } catch {
        return res.status(401).json({
            success: false,
            valid: false,
            message: "Your reset request has expired. Request a new code."
        });
    }

    try {
        const [rows] = await db.query(
            `SELECT codehash FROM password_resets
             WHERE user_id = ? AND token_hash = ? AND expires_at > UTC_TIMESTAMP()
             LIMIT 1`,
            [decoded.userId, hashToken(token)]
        );
        const resetRequest = rows[0];

        if (!resetRequest || typeof resetRequest.codehash !== "string") {
            return res.status(401).json({
                success: false,
                valid: false,
                message: "The reset code is invalid or has expired."
            });
        }

        const suppliedHash = Buffer.from(hashCode(code), "hex");
        const storedHash = Buffer.from(resetRequest.codehash, "hex");
        if (suppliedHash.length !== storedHash.length || !timingSafeEqual(suppliedHash, storedHash)) {
            return res.status(401).json({
                success: false,
                valid: false,
                message: "The reset code is invalid or has expired."
            });
        }

        return res.status(200).json({
            success: true,
            valid: true,
            resetToken: token,
            message: "Code verified. You can now reset your password."
        });
    } catch (error) {
        console.error("Password reset code verification failed:", error);
        return res.status(500).json({
            success: false,
            valid: false,
            message: "Unable to verify the reset code right now."
        });
    }
};

export const resetPassword = async (req, res) => {
    const { token, newPassword } = req.body ?? {};

    if (typeof token !== "string" || typeof newPassword !== "string" || newPassword.length < 8) {
        return res.status(400).json({
            success: false,
            message: "A valid reset token and a password of at least 8 characters are required."
        });
    }

    let decoded;
    try {
        decoded = jwt.verify(token, process.env.JWT_RESET_PASS);
    } catch {
        return res.status(401).json({
            success: false,
            message: "The reset link is invalid or has expired. Request a new code."
        });
    }

    let connection;
    try {
        connection = await db.getConnection();
        await connection.beginTransaction();
        const [rows] = await connection.query(
            `SELECT user_id FROM password_resets
             WHERE user_id = ? AND token_hash = ? AND expires_at > UTC_TIMESTAMP()
             LIMIT 1 FOR UPDATE`,
            [decoded.userId, hashToken(token)]
        );

        if (rows.length === 0) {
            await connection.rollback();
            return res.status(401).json({
                success: false,
                message: "The reset link is invalid or has expired. Request a new code."
            });
        }

        const passwordHash = await bcrypt.hash(newPassword, 10);
        const [updateResult] = await connection.query(
            "UPDATE users SET password_hash = ? WHERE id = ?",
            [passwordHash, decoded.userId]
        );
        if (updateResult.affectedRows !== 1) {
            await connection.rollback();
            return res.status(401).json({
                success: false,
                message: "The reset link is invalid or has expired. Request a new code."
            });
        }
        await connection.query(
            "DELETE FROM password_resets WHERE user_id = ? AND token_hash = ?",
            [decoded.userId, hashToken(token)]
        );
        await connection.commit();

        res.clearCookie("forgotPasstoken", resetCookieOptions);
        return res.status(200).json({
            success: true,
            message: "Password updated successfully."
        });
    } catch (error) {
        if (connection) {
            try {
                await connection.rollback();
            } catch (rollbackError) {
                console.error("Password reset transaction rollback failed:", rollbackError);
            }
        }
        console.error("Password reset failed:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to reset your password right now."
        });
    } finally {
        connection?.release();
    }
};
