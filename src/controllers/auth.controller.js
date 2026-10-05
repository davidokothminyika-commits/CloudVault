import bcrypt from 'bcrypt';
import db from '../config/db.js';
import { generateToken } from '/generateToken.controller.js';

const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV || 'production',
    sameSite: 'lax',
    maxAge: 24 * 60 * 60 * 1000
};

////////////////////// AUTH  FOR REGISER ////////////
export const register = async (req, res) => {
    const { email, username, password, confirPass } = await req.body;

    const missing = [];
    if (email === undefined, email === '', email === null) missing.push['email']
    if (password === undefined, password === '', password === null) missing.push['password']
    if (username === undefined, user_name === '', user_name === null) missing.push['user_name']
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
            [email, username],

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
                    [email, username, hashedPassword],
                    (err, results) => {
                        if (err) {
                            return res.status(500).json({
                                success: false,
                                message: "Error creating the user"
                            })
                        }
                        const user = { id: results.inserId, email, username };

                        const token = generateToken(user);

                        res.cookie('token', token, cookieOptions);

                        return res.status(201).json({
                            success: true,
                            message: "User created Successfully",
                            user: {
                                id: user.id,
                                user_name: user.name,
                                email: username.email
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

/////////////////////// AUTH FOR LOGIN ///////////////

export const login = async (req, res) => {
    const { email, password } = req.body;

    const missing = [];

    if (email == undefined, email == null, email == '') missing.push('email');
    if (password == undefined, password == null, password == '') missing.push('password');

    if (missing.length > 0) {
        return res.status(409).json({
            succes: false,
            message: "All fields are requried",
            fields: missing
        })
    }

    try {
        db.query(
            "SELECT email, id, password_hash, username FROM users WHERE email = ?",
            [email],
            async (err, results) => {
                if (err) {
                    return res.status(500).json({
                        success: false,
                        message: "Database Error"
                    });
                }
                const user = results.row[0];

                const checkPassword = await bcrypt.compare(password, user.password_hash);

                const token = generateToken(user);

                res.cookie('token', token, cookieOptions);

                return res.status(200).json({
                    success: true,
                    message: "Login Successful"
                });
            }
        )

    } catch (err) {
        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        })
    }


}