export function verifyRole(...role) {
    const allowed = role.flat().map((role) => String(role).toLowerCase());

    return function roleGuard(req, res, next) {
        if (!req.user) {
            console.log(`1From user middleware`);
            return res.status(401).json({
                success: false,
                message: "You must be signed in to continue"
            });
        }

        const userRole = String(req.user.role ?? '').toLowerCase();

        if (!allowed.includes(userRole)) {
            console.log(`2From user middleware`);
            return res.status(403).json({
                success: false,
                message: `This action requires one of these roles: ${allowed.join(', ')}, INSUFFICIENT_ROLE`
            });
        }

        return next();
    };
}