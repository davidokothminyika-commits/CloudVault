import jwt from 'jsonwebtoken';
import { generateToken } from '../controllers/generateToken.controller.js';

export const refreshAccessToken = (req, res) => {
    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
        return res.status(401).json({
            success: false,
            message: "Refresh token Missing"
        });
    }

    try {
        const decode = jwt.verify(refreshToken, process.env.JWY_REFRESH_SECRET);
        const newAccessToken = generateToken({ id: decode.userId });

        res.cookies('token', newAccessToken, {
            httpOnly: true,
            secure: process.env.JWT_TOKEN_SECRET,
            samesite: "secure",
            maxAge: 15 * 60 * 60 * 1000 //15 inutes
        });
        return res.json({
            message: "Access TOken Refreshed"
        });

    } catch (error) {
        console.error(error.message);
        return res.status(401).json({
            message: "Invalid Or Expired Token"
        });
    };
}