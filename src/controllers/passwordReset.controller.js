import { validate } from "deep-email-validator";
import jwt from "jsonwebtoken";
import { createHash, randomBytes } from "node:crypto";
import db from "../config/db.js";
import { forgotPassToken } from "./generateToken.controller.js";


export const validateEmail = async (req, res) => {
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
    console.log(`Email is valid: ${emailCheck.valid}`);

    const resMessage = "If email exists a reset password code has been sent please check inbox or spam folder";
    
    if (!emailCheck.valid) {
        return res.status(401).json({
            success: false,
            message: resMessage
        });
    }

    try {
        const [rows] = await db.query(
            `SELECT id, username, email, role FROM users WHERE email = ?`, [email]
        );

        const user = rows[0];

        if (!user) {
            return res.status(404).json({
                success: false,
                message: resMessage
            });
        }

        const verificationCode = randomBytes(6).toString("base64");

        console.log(verificationCode);

        const codeHash = createHash("sha256").update(String(verificationCode)).digest("hex"); //to be strored in the db
        console.log(codeHash);
        ////generate a token sent back to the user save it to the db

        const forgotToken = forgotPassToken(user);

        const [result] = await db.query(
            `INSERT INTO password_resets
            (user_id, token_hash, codehash) VALUES (?, ?, ?)`,
            [user.id, forgotToken, codeHash]
        );
        
        console.log(forgotToken);

        res.cookie("forgotPasstoken", forgotToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "Production",
            samesite: 'strict',
            maxAge: 15 * 60 * 1000
        });

        return res.status(200).json({
            success: true,
            message: resMessage
        });
        ///// codehash sent to the user and saved to the db  expiry time after 15
        ////

    } catch (error) {
        console.error(error.message);


        return res.status(500).json({
            success: false,
            message: "Error sending the code"
        });
    }
}

export const validateCode = async(req, res) => {
    const { code } = req.body;
    const token = req.cookies.forgotPasstoken;

    try{

        const decoded = jwt.verify(token, process.env.JWT_RESET_PASS);
        console.log(code);
        // console.log(validToken);
        // console.log(token);

        const id = decoded.userId;

        const [rows] = await db.query(
            `SELECT user_id, codehash, expires_at FROM password_resets WHERE user_id = ?`,
            [id]
        );

        const user = rows[0];

        console.log(user.expires_at);

        res.status(200).json({
            success: true,
            message: "fsfsa"
        })
        //validate the tokenrefresh
        ////check if the code is valid(exists)
        ///check if the code has expired (throw error) else
        /// redirect  to the reset password page

    }catch (err) {
        console.error(err.message);
        return res.status(500).json({
            success:false,
            message: "Code verification failed"
        });
    }
    
   

}