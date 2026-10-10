
import pool from "../config/db.js";

export const getProfile = async (req, res) => {

    try {
        const userId = req.user.userId;


        const [users] = await pool.query(
            `SELECT
                u.id,
                u.username,
                u.role,
                u.created_at,
                u.updated_at,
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
            console.log(userId);
            return res.status(404).json({
                success: false,
                message: "User account not found"
            });
        }

        const [socials] = await pool.query(
            `SELECT platform, url 
            FROM user_social 
            WHERE user_id = ?`,
            [userId]
        );

        return res.status(200).json({
            user: users[0],
            socials
        });

    } catch (err) {
        console.error("Profile fetch error", err.message);

        return res.status(500).json({
            message: "Unable to load profile"
        });
    }
};