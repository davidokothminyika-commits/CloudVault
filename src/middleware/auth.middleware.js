import jwt from 'jsonwebtoken';

export const verifyToken = async (req, res, next) => {
    try {
        const token = req.cookies.token;

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Access Denied no token provided"
            })
        }

        const decode = jwt.verify(token, process.env.JWT_SECRET);

        req.user = decode;

        next();

    } catch (err) {
        return res.status(500).json({
            success: false,
            message: "Invalid or Expired Token"
        })
    }
}