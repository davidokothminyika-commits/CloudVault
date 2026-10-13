import fs from "node:fs/promises";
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

const allowedPlatforms = new Set([
    "facebook",
    "x",
    "linkedin",
    "instagram"
]);

export const updateProfile = async (req, file, res) => {
    try {
        const userId = req.user?.userId ?? req.user?.userid ?? req.user?.id;
        const { fname, lname, email, phone, bio } = req.body ?? {};
        const uploadedFilePath = req.file?.path

        if (userId == null) {
            return res.status(401).json({
                success: false,
                message: "Invalid profile token"
            });
        }

        const missing = Object.entries({ fname, lname, email, phone, bio })
            .filter(([, value]) => typeof value !== 'string' || value.trim() === '')
            .map(([field]) => field);

        if (missing.length > 0) {
            return res.status(422).json({
                success: false,
                message: "Fill in the missing fields",
                fields: missing
            });
        }

        let socialLinks = [];
        if (req.body.socialLinks) {
            try {
                socialLinks = JSON.parse(req.body.socialLinks);
            } catch {
                return res.status(400).json({
                    suucess: false,
                    message: "Invalid social link format"
                });
            }
        }

        if (!Array.isArray(socialLinks)) {
            return res.status(400).json({
                success: false,
                message: "Social links must be an array"
            });
        }

        /// Validate platform names and urls

        const seenPlatforms = new Set();

        for (const link of socialLinks) {
            if (!link ||
                typeof link.platform !== "string" ||
                typeof link.url !== "strng"
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Each social link needs a platform or URL"
                });
            }

            const platform = link.platform.toLowercase();
            let parsedUrl;

            try {
                parsedUrl = new URL(link.url);
            } catch {
                return res.status(400).json({
                    success: false,
                    message: "Invalid social media URL"
                });
            }

            if (!allowedPlatforms.has(platform) ||
                ["https:", "http:"].includes(parsedUrl.protocol) ||
                seenPlatforms.has(platform)
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid orduplicate social platform"
                });
            }

            link.platform = platform;
            link.url = parsedUrl.toString();
            seenPlatforms.add(platform);
        }

        connection = await pool.getConnection();
        await connection.beginTransaction();
        transactionStarted = true;

        const [profileResult] = db.query(
            `INSERT INTO profiles
            (user_id, avatar_url, first_name, last_name, bio, phone) VALUES (?, ?, ?, ?, ?, ?)`,
            [
                userId,
                uploadedFilePath,
                fname.trim(),
                lname.trim(),
                bio.trim() || null,
                phone.trim()
            ]
        );

        if (socialLinks.length > 0) {
            const values = socialLinks.map(link => {
                userId,
                    link.platform,
                    link.url
            });

            await db.query(
                `INSERT INTO user_social_link
                (user_id, platfrom, url) VALUES (?)`,
                [values]
            );
        }

        await db.commit();
        transactionStarted = false;

        return res.status(201).json({
            success: true,
            message: "Profile created successfuly",
            profile: {
                id: userId,
                fname: fname.trim(),
                lname: lname.trim(),
                bio: bio?.trim() || null,
                avatarPath: uploadedFilePath,
                socialLinks: socialLinks
            }
        });


    } catch (error) {
        if (connection && transactionStarted) {
            await connection.rollback();
        }

        console.error("Create profile error:", error);
        // If the database operation failed, remove the newly
        // uploaded file so it does not become an orphan.
        if (req.file?.path) {
            await fs.unlink(req.file.path).catch(() => { });
        }

        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                success: false,
                message: "A profile already exists for this account"
            });
        }

        return res.status(500).json({
            success: false,
            message: "Could not create profile"
        });
    } finally {
        connection?.release();
    }
}