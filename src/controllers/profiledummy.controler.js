
import fs from "node:fs/promises";
import pool from "../config/database.js";

const allowedPlatforms = new Set([
    "github",
    "linkedin",
    "instagram",
    "facebook",
    "x",
    "youtube",
    "tiktok"
]);

export const createProfile = async (req, res) => {
    let connection;
    let transactionStarted = false;

    try {
        const userId = req.user.id;
        const { full_name, bio } = req.body;

        // Validate required fields.
        if (!full_name?.trim()) {
            return res.status(400).json({
                success: false,
                message: "Full name is required"
            });
        }

        // Parse the social links sent as JSON in FormData.
        let socialLinks = [];

        if (req.body.socialLinks) {
            try {
                socialLinks = JSON.parse(req.body.socialLinks);
            } catch {
                return res.status(400).json({
                    success: false,
                    message: "Invalid social links format"
                });
            }
        }

        if (!Array.isArray(socialLinks)) {
            return res.status(400).json({
                success: false,
                message: "Social links must be an array"
            });
        }

        // Validate platform names and URLs.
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

        // Create the profile for the authenticated account.
        const avatarPath = req.file
            ? `/uploads/avatars/${req.file.filename}`
            : null;

        const [profileResult] = await connection.query(
            `INSERT INTO profiles
                (user_id, full_name, bio, avatar_path)
             VALUES (?, ?, ?, ?)`,
            [
                userId,
                full_name.trim(),
                bio?.trim() || null,
                avatarPath
            ]
        );

        const profileId = profileResult.insertId;

        // Save each social link against the new profile.
        if (socialLinks.length > 0) {
            const values = socialLinks.map(link => [
                profileId,
                link.platform,
                link.url
            ]);

            await connection.query(
                `INSERT INTO social_links
                    (profile_id, platform, url)
                 VALUES ?`,
                [values]
            );
        }

        await connection.commit();
        transactionStarted = false;

        return res.status(201).json({
            success: true,
            message: "Profile created successfully",
            profile: {
                id: profileId,
                full_name: full_name.trim(),
                bio: bio?.trim() || null,
                avatar_path: avatarPath,
                social_links: socialLinks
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
};
