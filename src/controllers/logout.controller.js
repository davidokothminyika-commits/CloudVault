const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: "lax",
    path: "/"
};

export const logout = (req, res) => {
    res.clearCookie("token", cookieOptions);
    res.clearCookie("refreshToken", cookieOptions);
    return res.status(200).json({
        success: true,
        message: "Logged Out"
    })
}