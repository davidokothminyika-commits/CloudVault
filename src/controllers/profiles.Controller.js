import fs from "node:fs/promises";
import path from "node:path";
import { default as pool } from "../config/db.js";

const getAvatarUrl = (avatarPath) => {
    if (!avatarPath) return null;

    try {
        const url = new URL(avatarPath);
        if (["http:", "https:", "data:"].includes(url.protocol)) {
            return avatarPath;
        }
    } catch {
        // Stored filesystem paths from older uploads are converted below.
    }

    const filename = path.basename(avatarPath);
    return filename ? `/uploads/avatar/${encodeURIComponent(filename)}` : null;
};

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

        const user = {
            ...users[0],
            avatar_url: getAvatarUrl(users[0].avatar_url)
        };

        return res.status(200).json({
            success: true,
            user,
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

export const createProfile = async (req, res) => {
    let connection;
    let transactionStarted = false;

    try {
        const userId = req.user?.userId ?? req.user?.userid ?? req.user?.id;
        const { fname, lname, phone, bio } = req.body ?? {};   // email removed unless used
        const uploadedFilePath = req.file?.path;
        const avatarUrl = uploadedFilePath
            ? `/uploads/avatar/${encodeURIComponent(path.basename(uploadedFilePath))}`
            : null;

        if (userId == null) {
            return res.status(401).json({
                success: false,
                message: "Invalid profile token"
            });
        }

        const missing = Object.entries({ fname, lname, phone })
            .filter(([, value]) => typeof value !== "string" || value.trim() === "")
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
                    success: false,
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

        const seenPlatforms = new Set();

        for (const link of socialLinks) {
            if (
                !link ||
                typeof link.platform !== "string" ||
                typeof link.url !== "string"
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Each social link needs a platform and URL"
                });
            }

            const platform = link.platform.toLowerCase();
            let parsedUrl;

            try {
                parsedUrl = new URL(link.url);
            } catch {
                return res.status(400).json({
                    success: false,
                    message: "Invalid social media URL"
                });
            }

            if (
                !allowedPlatforms.has(platform) ||
                !["https:", "http:"].includes(parsedUrl.protocol) ||
                seenPlatforms.has(platform)
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid or duplicate social platform"
                });
            }

            link.platform = platform;
            link.url = parsedUrl.toString();
            seenPlatforms.add(platform);
        }

        connection = await pool.getConnection();
        await connection.beginTransaction();
        transactionStarted = true;

        /// the following can be use dfor first time upload and for update
        //  of the same record without htrowing an error
        const [profileResult] = await connection.query(
            `INSERT INTO profiles
             (user_id, avatar_url, first_name, last_name, bio, phone)
             VALUES (?, ?, ?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE
                 avatar_url = COALESCE(VALUES(avatar_url), avatar_url),
                 first_name = VALUES(first_name),
                 last_name  = VALUES(last_name),
                 bio        = VALUES(bio),
                 phone      = VALUES(phone)`,
            [
                userId,
                avatarUrl,
                fname.trim(),
                lname.trim(),
                bio?.trim() || null,
                phone.trim()
            ]
        );

        // Refresh socials: delete old, insert new
        await connection.query(
            `DELETE FROM user_social_link WHERE user_id = ?`,
            [userId]
        );

        if (socialLinks.length > 0) {
            const values = socialLinks.map(link => [
                userId,
                link.platform,
                link.url
            ]);

            await connection.query(
                `INSERT INTO user_social_link (user_id, platform, url) VALUES ?`,
                [values]
            );
        }

        await connection.commit();
        transactionStarted = false;

        return res.status(200).json({
            success: true,
            message: "Profile saved successfully",
            profile: {
                id: userId,
                fname: fname.trim(),
                lname: lname.trim(),
                bio: bio?.trim() || null,
                avatarPath: avatarUrl,
                socialLinks
            }
        });

    } catch (error) {
        if (connection && transactionStarted) {
            await connection.rollback();
        }

        console.error("Update profile error:", error);

        if (req.file?.path) {
            await fs.unlink(req.file.path).catch(() => { });
        }

        return res.status(500).json({
            success: false,
            message: "Could not save profile"
        });

    } finally {
        connection?.release();
    }
};

export const updateProfile = async (req, res) => {
    let connection;
    let transactionStarted = false;

    try {
        const userId = req.user?.userId ?? req.user?.userid ?? req.user?.id;
        if (userId == null) {
            return res.status(401).json({ success: false, message: "Invalid profile token" });
        }

        // 1. Gather optional fields from the body
        const { fname, lname, phone, bio } = req.body ?? {};
        const uploadedFilePath = req.file?.path;
        const avatarUrl = uploadedFilePath
            ? `/uploads/avatar/${encodeURIComponent(path.basename(uploadedFilePath))}`
            : null;

        // 2. Optional: Parse social links ONLY if they were actually sent
        let socialLinks = null;
        if (req.body.socialLinks) {
            try {
                socialLinks = JSON.parse(req.body.socialLinks);
            } catch {
                return res.status(400).json({ success: false, message: "Invalid social link format" });
            }

            if (!Array.isArray(socialLinks)) {
                return res.status(400).json({ success: false, message: "Social links must be an array" });
            }

            // Perform your existing platform loop & validation here...
            // (Omitted here for brevity, but keep your loop rules intact)
        }

        connection = await pool.getConnection();
        await connection.beginTransaction();
        transactionStarted = true;

        // 3. Update profiles table safely using COALESCE
        // If a variable is undefined/null, COALESCE tells MySQL to fall back to the existing column value.
        await connection.query(
            `UPDATE profiles 
             SET 
                avatar_url = COALESCE(?, avatar_url),
                first_name = COALESCE(?, first_name),
                last_name  = COALESCE(?, last_name),
                bio        = COALESCE(?, bio),
                phone      = COALESCE(?, phone)
             WHERE user_id = ?`,
            [
                avatarUrl,
                fname?.trim() || null,
                lname?.trim() || null,
                bio?.trim() || null,
                phone?.trim() || null,
                userId
            ]
        );

        // 4. ONLY update social links if the frontend explicitly provided them
        if (socialLinks !== null) {
            // Delete old ones first
            await connection.query(`DELETE FROM user_social_link WHERE user_id = ?`, [userId]);

            if (socialLinks.length > 0) {
                const values = socialLinks.map(link => [userId, link.platform, link.url]);
                await connection.query(
                    `INSERT INTO user_social_link (user_id, platform, url) VALUES ?`,
                    [values]
                );
            }
        }

        await connection.commit();
        transactionStarted = false;

        return res.status(200).json({
            success: true,
            message: "Profile updated successfully"
        });

    } catch (error) {
        if (connection && transactionStarted) await connection.rollback();
        console.error("Update profile error:", error);
        if (req.file?.path) await fs.unlink(req.file.path).catch(() => {});
        return res.status(500).json({ success: false, message: "Could not update profile" });
    } finally {
        connection?.release();
    }
};
