import { validate } from "deep-email-validator";
import { randomInt } from "node:crypto";
import db from "../config/db.js";
import { generateToken } from "./generateToken.controller.js";

export const validateEmail = async (res, req) => {
    const { email } = req.body ?? {};

    if (!email) {
        return res.status(401).json({
            success: false,
            message: "Email is required"
        });
    }

    const emailCheck = await validate({
        email: email,
        validateRegex: true,
        validateTypo: true,
        validateDisposable: true,
        validateMx: true,
        validateSMTP: false
    });
    console.log(emailCheck.validators);

    if (!emailCheck.valid) {
        return res.status(401).json({
            success: false,
            message: "Invalid email address"
        });
    }

    try {
        const [rows] = db.query(
            `SELECT id, username, email, role FROM users WHERE email = ?`, [email]
        );

        const user = rows[0];

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "Invalid email address"
            });
        }

        const verificationCode = randomInt(100000, 1000000).toString();

        const codeHash = createHash("sha256").update(verificationCode).digest("hex"); //to be strored in the db
        console.log(codeHash);
        ////generate a token sent back to the user save it to the db

        const token = generateToken(user);

        const [result] = await db.query(
            `INSERT INTO password_resets
            (user_id, token_hash, codehash) VALUES (?, ?, ?)`,
            [user.id, token, codeHash]
        )

        console.log(token);

        return res.status(200).json({
            success: false,
            message: "Email verified Enter code sent to email to continue"
        })
        ///// codehash sent to the user and saved to the db  expiry time after 15
        ////

    } catch (error) {

    }


}