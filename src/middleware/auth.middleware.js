import jwt from 'jsonwebtoken';

export const verifyToken = async (req, res, next) => {
    try {
        const token = req.cookies.token;

        if (!token) {

            if (req.headers.accept && req.headers.accept.includes('text/html')) {
                return res.redirect('/login');
            }
            return res.status(401).json({
                success: false,
                code: "INVALID_TOKEN",
                message: "Access Denied no token provided"
            })
        }

        const decode = jwt.verify(token, process.env.JWT_SECRET);

        req.user = decode;

        next();

    } catch (err) {
        if (req.headers.accept && req.headers.accept.includes('text/html')) {
            return res.redirect('/login');
        }
        return res.status(401).json({
            success: false,
            code: "TOKEN_EXPIRED",
            message: "Invalid or Expired Token"
        })
    }
}