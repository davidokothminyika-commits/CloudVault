import bcrypt from 'bcrypt';
import { validate } from "deep-email-validator";
import db from '../config/db.js';
import { generateRefreshToken, generateToken } from './generateToken.controller.js';

const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 24 * 60 * 60 * 1000
};

////////////////////// AUTH  FOR REGISER ////////////
export const register = async (req, res) => {
    const { email, username, password, confirPass } = req.body ?? {};

    const missing = Object.entries({ email, username, password, confirPass })
        .filter(([, value]) => typeof value !== 'string' || value.trim() === '')
        .map(([field]) => field);

    if (missing.length > 0) {
        return res.status(400).json({
            success: false,
            message: "All fields are required",
            fields: missing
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


    if (password !== confirPass) {
        return res.status(400).json({
            success: false,
            message: "Error Confirm passwords"
        });
    }



    try {
        const [existingUsers] = await db.query(
            'SELECT id FROM users WHERE email = ? OR username = ?',
            [email, username]
        );

        if (existingUsers.length > 0) {
            return res.status(409).json({
                success: false,
                message: 'Email or username already exists'
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const [insertResult] = await db.query(
            'INSERT INTO users (email, username, password_hash) VALUES (?, ?, ?)',
            [email, username, hashedPassword]
        );
        const userid = { id: insertResult.insertId, email, username };

        const [userResult] = await db.query(
            `SELECT id, email, username, role FROM users
            WHERE id = ?`,
            [userid.id]
        );
        console.log(userResult);
        const user = userResult[0];

        const token = generateToken(user);

        res.cookie('token', token, cookieOptions);
        //// testing /////
        const rolee = user.role;
        console.log(rolee);

        return res.status(201).json({
            success: true,
            message: 'User created successfully',
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
                role: user.role
            },
            token
        });
    } catch (error) {
        console.error('Registration failed:', error);
        return res.status(500).json({
            success: false,
            message: 'Error creating the user'
        });
    }
}

/////////////////////// AUTH FOR LOGIN ///////////////

export const login = async (req, res) => {
    const { email, password } = req.body ?? {};

    const missing = [];

    if (email == undefined || email == null || email == "") missing.push('email');
    if (password == undefined || password == null || password == "") missing.push('password');

    if (missing.length > 0) {
        return res.status(409).json({
            success: false,
            message: "All fields are requried",
            fields: missing
        })
    }

    try {
        const [results] = await db.query(
            "SELECT email, id, password_hash, username, role FROM users WHERE email = ?",
            [email]
        );
        const user = results[0];

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        const checkPassword = await bcrypt.compare(password, user.password_hash);

        if (!checkPassword) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const token = generateToken(user);
        const refreshtoken = generateRefreshToken(user);

        res.cookie('token', token, cookieOptions);
        res.cookie('refreshToken', refreshtoken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000
        });

        console.log(user.role);

        const dashboardUrl = user.role === 'admin' ? 'http://localhost:5000/admin' : 'http://localhost:5000/dashboard';

        return res.status(200).json({
            success: true,
            message: "Login Successful",
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
                role: user.role
            },
            token,
            refreshToken: refreshtoken,
            dashboardUrl
        });

    } catch (err) {
        console.error(err.message);
        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        })
    }


}

export const users = async (req, res) => {
    try{
        const [rows] = await db.query(
            `SELECT id, email, username, role FROM users`
        );

        const data = rows;

        if(!data) {
            return res.status(404).json({
                success: true,
                message: "No records in the databse"
            });
        }

        console.log(data);

        return res.status(200).json({
            success: true,
            message: "Data retrieved successfuly",
            users: data
        });
    } catch (err) {
        console.error(err.message);

        return res.status(500).json({
            success: false,
            message: "Error retriving users from the database"
        });
    }
}