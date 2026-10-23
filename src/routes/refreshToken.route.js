import jwt from 'jsonwebtoken';
import { generateToken } from '../controllers/generateToken.controller.js';

const getRefreshSecret = () => {
    return process.env.JWT_REFRESH_TOKEN_SECRET || process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET;
};

export const refreshAccessToken = (req, res) => {
    const refreshToken = req.cookies?.refreshToken;

    if (!refreshToken) {
        return res.status(401).json({
            success: false,
            message: "Refresh token Missing"
        });
    }

    try {
        const decode = jwt.verify(refreshToken, getRefreshSecret());
        const newAccessToken = generateToken({
            id: decode.userId,
            username: decode.userName,
            email: decode.email,
            role: decode.role
        });

        res.cookie('token', newAccessToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            path: '/',
            maxAge: 60 * 60 * 1000 // 1 hour
        });

        return res.status(200).json({
            success: true,
            message: "Access Token Refreshed",
            token: newAccessToken
        });

    } catch (error) {
        console.error(error.message);
        return res.status(401).json({
            success: false,
            message: "Invalid Or Expired Token"
        });
    }
}