import jwt from "jsonwebtoken";

export const generateToken = (user) => {

    const token = jwt.sign(
        {
            userid: user.id,
            userName: user.user_name,
            email: user.email
        },
        process.env.JWT_SECRET,
        {
            expiresIn: process.env.EXPIRES_IN || '1h'
        }
    );
};