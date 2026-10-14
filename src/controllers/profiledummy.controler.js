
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
//////////////// DUMMY 2 //////////////////////////////////////

// src/controllers/profileController.js
const pool = require('../config/db');
const { deleteFile } = require('../middleware/upload');
const path = require('path');

exports.completeSignup = async (req, res) => {
    // Multer already wrote the file (if provided)
    const filePath = req.file?.path;
    const relativePath = req.file
        ? `/uploads/avatars/${path.basename(req.file.path)}`
        : null;

    const conn = await pool.getConnection();

    try {
        // --- 1. Parse + validate body ---
        const { name } = req.body;

        // socialLinks comes as JSON string from multipart form-data
        let socialLinks = [];
        if (req.body.socialLinks) {
            try {
                socialLinks = JSON.parse(req.body.socialLinks);
            } catch {
                throw { status: 400, message: 'socialLinks must be valid JSON' };
            }
        }

        if (!name || typeof name !== 'string' || name.trim().length < 2) {
            throw { status: 400, message: 'Name is required (min 2 chars)' };
        }

        if (!Array.isArray(socialLinks)) {
            throw { status: 400, message: 'socialLinks must be an array' };
        }

        const ALLOWED_PLATFORMS = ['twitter', 'linkedin', 'github', 'facebook', 'instagram'];
        for (const link of socialLinks) {
            if (!ALLOWED_PLATFORMS.includes(link.platform)) {
                throw { status: 400, message: `Unsupported platform: ${link.platform}` };
            }
            try {
                new URL(link.url);
            } catch {
                throw { status: 400, message: `Invalid URL for ${link.platform}` };
            }
        }

        // --- 2. Start transaction ---
        await conn.beginTransaction();

        // Verify user exists and hasn't already completed signup
        const [rows] = await conn.execute(
            'SELECT id, signup_completed FROM users WHERE id = ? FOR UPDATE',
            [req.user.id]
        );
        if (rows.length === 0) throw { status: 404, message: 'User not found' };
        if (rows[0].signup_completed) {
            throw { status: 409, message: 'Signup already completed' };
        }

        // --- 3. Update user (name + avatar) ---
        await conn.execute(
            'UPDATE users SET name = ?, avatar_url = COALESCE(?, avatar_url), signup_completed = TRUE WHERE id = ?',
            [name.trim(), relativePath, req.user.id]
        );

        // --- 4. Insert social links ---
        if (socialLinks.length > 0) {
            const values = socialLinks.map((l) => [req.user.id, l.platform, l.url.trim()]);
            // Bulk insert
            await conn.query(
                'INSERT INTO user_social_links (user_id, platform, url) VALUES ?',
                [values]
            );
        }

        // --- 5. Commit ---
        await conn.commit();

        return res.status(200).json({
            message: 'Signup completed',
            user: {
                id: req.user.id,
                name: name.trim(),
                avatar_url: relativePath,
                socialLinks,
            },
        });
    } catch (err) {
        // Rollback DB changes
        try { await conn.rollback(); } catch (e) { console.error('Rollback failed:', e); }

        // Remove uploaded file since DB failed
        if (filePath) deleteFile(filePath);

        const status = err.status || 500;
        const message = err.status ? err.message : 'Signup failed';
        if (!err.status) console.error(err);

        return res.status(status).json({ message });
    } finally {
        conn.release();
    }
};