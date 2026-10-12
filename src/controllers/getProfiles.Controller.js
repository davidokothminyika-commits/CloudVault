
import pool from "../config/db.js";

export const getProfile = async (req, res) => {
    try {
        const userId = req.user?.userId ?? req.user?.userid ?? req.user?.id;

        if (userId == null) {
            return res.status(401).json({
                success: false,
                message: "Invalid profile token"
            });
        }

        const [users] = await pool.query(
            `SELECT
                u.id,
                u.username,
                u.email,
                u.role,
                u.created_at,
                u.updated_at,
                p.first_name,
                p.last_name,
                p.phone,
                p.bio,
                p.avatar_url
            FROM users AS u
            LEFT JOIN profiles AS p
                ON p.user_id = u.id
            WHERE u.id = ?
            LIMIT 1`,
            [userId]
        );

        if (users.length === 0) {
            return res.status(404).json({
                success: false,
                message: "User account not found"
            });
        }

        const [socials] = await pool.query(
            `SELECT platform, url 
            FROM user_social_link 
            WHERE user_id = ?`,
            [userId]
        );

        return res.status(200).json({
            success: true,
            user: users[0],
            socials
        });

    } catch (err) {
        console.error("Profile fetch error:", err.message);

        return res.status(500).json({
            success: false,
            message: "Unable to load profile"
        });
    }
};