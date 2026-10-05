import bcrypt from 'bcrypt';
import db from '../config/db.js';
import { generateToken } from '/generateToken.controller.js';

const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV || 'production',
    sameSite: 'lax',
    maxAge: 24 * 60 * 60 * 1000
};

export const register = async (req, res) => {
    const { email, user_name, password, confirPass } = await req.body;

    const missing = [];
    if (email === undefined, email === '', email === null) missing.push['email']
    if (password === undefined, password === '', password === null) missing.push['password']
    if (user_name === undefined, user_name === '', user_name === null) missing.push['user_name']
    if (confirPass === undefined, confirPass === '', confirPass === null) missing.push['confirPass']

    if (missing.length > 0) {
        return res.status(401).json({
            success: false,
            message: "All fields are required",
            fileds: missing
        });
    }

    if (password !== confirPass) {
        return res.status(400).json({
            success: false,
            message: "Error Confirm passwords"
        });
    }



    try {
        db.query(
            'SELECT email, username FROM users WHERE email = ? AND username = ?',
            [email, user_name],

            async (err, results) => {
                if (err) {
                    return res.status(500).json({
                        success: false,
                        message: 'Database Error'
                    })
                }

                if (results.length > 0) {
                    return res.status(409).json("User Already exists")
                }

                const hashedPassword = await bcrypt.hash(password, 10);

                db.query(
                    "INSERT INTO users (email, username, password_hash) VALUES ( ?, ?, ?)",
                    [email, user_name, hashedPassword],
                    (err, results) => {
                        if (err) {
                            return res.status(500).json({
                                success: false,
                                message: "Error creating the user"
                            })
                        }
                        const user = { id: results.inserId, email, user_name };

                        const token = generateToken(user);

                        res.cookie('token', token, cookieOptions);

                        return res.status(201).jsin({
                            success: true,
                            message: "User created Successfully",
                            user: {
                                id: user.id,
                                user_name: user.name,
                                email: user_name.email
                            },
                            token: token
                        });
                    }
                )
            }
        )

    } catch (error) {
        return res.status(500).josn({
            succes: false,
            message: "Error connecting to the database"
        })
    }
}
