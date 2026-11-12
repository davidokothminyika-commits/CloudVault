// Finds expired files, removes physical files and deletes database records.


import fs from "fs/promises";
import path from "path";

import pool from "../config/db.js";
import { uploadDirectory } from "../config/storage.js";

const RETENTION_DAYS = Number(process.env.TRASH_RETENTION_DAYS || 30);
const BATCH_SIZE = 100;

const storageRoot = path.resolve(uploadDirectory);

/**
 * Resolve and validate a stored file path.
 * Supports absolute and relative storage paths.
 */
const resolveStoragePath = (storedPath) => {
    if (!storedPath || typeof storedPath !== "string") {
        throw new Error("Invalid storage path");
    }

    const filePath = path.isAbsolute(storedPath)
        ? path.resolve(storedPath)
        : path.resolve(storageRoot, storedPath);

    const relativePath = path.relative(storageRoot, filePath);

    if (
        relativePath === "" ||
        relativePath.startsWith(`..${path.sep}`) ||
        relativePath === ".." ||
        path.isAbsolute(relativePath)
    ) {
        throw new Error("File path is outside the CloudVault storage directory");
    }

    return filePath;
};

/**
 * Permanently delete one expired file.
 */
const permanentlyDeleteFile = async (fileId) => {
    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        // Lock and recheck the record.
        // This prevents a concurrent restoration from racing with deletion.
        const [rows] = await connection.query(
            `SELECT id, storage_path
             FROM files
             WHERE id = ?
             AND deleted_at IS NOT NULL
             AND deleted_at <= DATE_SUB(NOW(), INTERVAL ? DAY)
             FOR UPDATE`,
            [fileId, RETENTION_DAYS]
        );

        const file = rows[0];

        if (!file) {
            await connection.commit();
            return "skipped";
        }

        const filePath = resolveStoragePath(file.storage_path);

        try {
            // Resolve symlinks before deleting.
            const actualPath = await fs.realpath(filePath);
            const actualRelativePath = path.relative(
                storageRoot,
                actualPath
            );

            if (
                !actualRelativePath ||
                actualRelativePath.startsWith(`..${path.sep}`) ||
                actualRelativePath === ".." ||
                path.isAbsolute(actualRelativePath)
            ) {
                throw new Error("Resolved file path is outside CloudVault storage");
            }

            await fs.unlink(filePath);

        } catch (err) {
            // Missing physical files can still have expired DB records.
            if (err.code !== "ENOENT") {
                throw err;
            }
        }

        // Delete the record only after physical deletion succeeds
        // or the physical file is already missing.
        const [result] = await connection.query(
            `DELETE FROM files
                WHERE id = ?
                AND deleted_at IS NOT NULL
                AND deleted_at <= DATE_SUB(NOW(), INTERVAL ? DAY)`,
            [fileId, RETENTION_DAYS]
        );

        if (result.affectedRows !== 1) {
            throw new Error(`Could not delete file record ${fileId}`);
        }

        await connection.commit();

        return "deleted";

    } catch (err) {
        await connection.rollback();
        throw err;

    } finally {
        connection.release();
    }
};

/**
 * Find expired files and process them in batches.
 */
export const cleanupExpiredTrash = async () => {
    const stats = await fs.stat(storageRoot);

    if (!stats.isDirectory()) {
        throw new Error("CloudVault storage directory is unavailable");
    }
    if (
        !Number.isInteger(RETENTION_DAYS) ||
        RETENTION_DAYS < 1
    ) {
        throw new Error("TRASH_RETENTION_DAYS must be a positive integer");
    }

    const [expiredFiles] = await pool.query(
        `SELECT id
            FROM files
            WHERE deleted_at IS NOT NULL
            AND deleted_at <= DATE_SUB(NOW(), INTERVAL ? DAY)
            ORDER BY deleted_at ASC
            LIMIT ?`,
        [RETENTION_DAYS, BATCH_SIZE]
    );

    const results = {
        checked: expiredFiles.length,
        deleted: 0,
        skipped: 0,
        failed: 0
    };

    for (const file of expiredFiles) {
        try {
            const status = await permanentlyDeleteFile(file.id);

            if (status === "deleted") {
                results.deleted++;
            } else {
                results.skipped++;
            }

        } catch (err) {
            results.failed++;

            console.error(
                `Trash cleanup failed for file ${file.id}:`,
                err.message
            );
        }
    }

    console.log("CloudVault Trash cleanup completed:", results);

    return results;
};
