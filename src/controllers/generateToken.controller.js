import jwt from "jsonwebtoken";

export const generateToken = (user) => {

    return jwt.sign(
        {
            userId: user.id,
            userName: user.username,
            email: user.email,
            role: user.role
        },
        process.env.JWT_SECRET,
        {
            expiresIn: process.env.EXPIRES_IN || '1h'
        }
    );
};

export const generateRefreshToken = (user) => {
    const secret = process.env.JWT_REFRESH_TOKEN_SECRET || process.env.JWT_SECRET;

    return jwt.sign(
        {
            userId: user.id
        },
        secret,
        {
            expiresIn: "7d"
        }
    );
};

export const forgotPassToken = (user) => {
    return jwt.sign(
        {
            userId: user.id,
            userName: user.username,
            email: user.email,
            role: user.role
        }, 
            process.env.JWT_RESET_PASS,
        {
            expiresIn: '15min'
        }
    );
}