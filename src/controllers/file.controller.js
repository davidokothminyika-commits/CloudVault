import fs from "fs/promises";
import { unlink } from "node:fs/promises";
import path from 'node:path';
import pool from '../config/db.js';
import { uploadDirectory } from "../config/storage.js";
////later add a controller to uload multiple files
export const upload1File = async (req, res) => {
    let connection;
    let transactionStarted = false;
    let uploadedFilePath;

    try {
        const userId = req.user?.userId ?? req.user?.userid ?? req.user?.id;
        console.log(`From file controller... the user id ${userId} is uploading file `)
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please select a file to upload"
            });
        }


        if (!userId) {
            return res.status(400).json({
                success: false,
                message: "You must be logged in to upload a file"
            });
        }

        const {
            originalname: originalFileName,
            filename: storeName,
            path: filePath,
            mimetype,
            size: fileSize
        } = req.file;



        if (!originalFileName || !storeName || !filePath) {
            return res.status(400).json({
                success: false,
                message: "Invalid file name"
            });
        }

        uploadedFilePath = filePath;

        connection = await pool.getConnection();
        await connection.beginTransaction();
        transactionStarted = true;

        const [fileResult] = await connection.query(
            `INSERT INTO files
                (   user_id,
                    original_name,
                    storage_name,
                    file_size,
                    mime_type,
                    storage_path
                ) VALUES (?, ?, ?, ?, ?, ?)`,
            [
                userId,
                originalFileName,
                storeName,
                fileSize,
                mimetype,
                uploadedFilePath
            ]
        );

        await connection.commit();
        transactionStarted = false;

        return res.status(200).json({
            success: true,
            message: "New File uploaded successfully",
            uploaded_details: {
                id: fileResult.insertId,
                userId,
                originalFileName,
                storeName,
                fileSize,
                mimetype
            }
        });

    } catch (err) {
        console.error("File upload error:", err);

        if (connection && transactionStarted) {
            try {
                await connection.rollback();
                transactionStarted = false;
            } catch (rollbackError) {
                console.error("Transaction rollback failed:", rollbackError);
            }
        }

        // Remove the disk file if the database operation failed.
        if (uploadedFilePath) {
            try {
                await unlink(uploadedFilePath);
            } catch (cleanupError) {
                if (cleanupError.code !== "ENOENT") {
                    console.error("Uploaded file cleanup failed:", cleanupError);
                }
            }
        }

        return res.status(500).json({
            success: false,
            message: "The file failed to upload try again later"
        });
    } finally {
        connection?.release();
    }
}

//trash file
export const trashFile = async (req, res) => {
    const fileId = req.params?.id;
    const userId = req.user?.id ?? req.user?.Id ?? req.user?.userid ?? req.user?.userId;

    if (!/^[1-9]\d*$/.test(fileId)) {
        return res.status(400).json({
            success: false,
            message: "Invalid file id supplied"
        });
    }

    try {
        const [rows] = await pool.query(
            `UPDATE files
                SET deleted_at = NOW()
                WHERE user_id = ?
                AND id = ?
                AND dleted_at IS NULL`,
            [userId, fileId]
        );

        if (rows.affectedRows === 0) {
            return res.status(409).json({
                success: false,
                message: "File not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "File added to trash"
        });

    } catch (err) {
        console.error(err.message);
        return next(err);
    }
}
/// list trsh files adnd sort by the colun in the rrequired order//ading search functionality in the trash
export const listTrash = async (req, res) => {
    try {
        const userId = req.user?.id ?? req.user?.Id ?? req.user?.userid ?? req.user?.userId;

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "You must be logged in to continue"
            });
        }

        const allowedColumns = {
            name: "original_name",
            size: "file_size",
            deleted_at: "deleted_at"
        };

        const sortBy = typeof req.query.sort_by === "string" ? req.query.sort_by : "deleted_at";
        const requestedOrder = typeof req.query.order === "string" ? req.query.order.toUpperCase() : "DESC";
        const searchQuery = typeof req.query.search === "string" ? req.query.search.trim() : "";

        const dbSortColumn = allowedColumns[sortBy] ?? "deleted_at";
        const dbOrder = ["ASC", "DESC"].includes(requestedOrder) ? requestedOrder : "DESC";

        const queryParams = [userId];
        let searchSQL = "";

        if (searchQuery) {
            searchSQL = " AND original_name LIKE ?";
            queryParams.push(`%${searchQuery}%`);
        }

        const [files] = await pool.query(
            `SELECT
                id,
                user_id,
                original_name,
                mime_type,
                file_size,
                deleted_at,
                created_at,
                updated_at
            FROM files
            WHERE deleted_at IS NOT NULL
                AND user_id = ?${searchSQL}
            ORDER BY ${dbSortColumn} ${dbOrder}`,
            queryParams
        );

        return res.status(200).json({
            success: true,
            message: files.length ? "Files in trash retrieved successfully" : "No files found in trash",
            count: files.length,
            files
        });
    } catch (err) {
        console.error("Error listing trash files:", err);
        return res.status(500).json({
            success: false,
            message: "Error listing files in trash"
        });
    }
};

//restore trash
export const restoreTrash = async (req, res) => {
    const fileId = req.params?.id;
    const userId = req.user?.id ?? req.user?.Id ?? req.user?.userid ?? req.user?.userId;

    if (!userId) {
        return res.status(401).json({
            success: false,
            message: "Please login to continue"
        });
    }

    if (!fileId || !/^[1-9]\d*$/.test(fileId)) {
        return res.status(400).json({
            success: false,
            message: "Invalid file ID"
        });

    }
    try {

        const [rows] = await pool.query(
            `UPDATE files
            SET deleted_at = NULL
            WHERE id = ? AND user_id = ?`,
            [fileId, userId]
        );

        if (rows.affectedRows === 0) {
            return res.status(404).json({
                success: true,
                message: "File already moved from trash"
            });
        }

        const file = rows[0].affectedRows;

        return res.status(200).json({
            success: true,
            message: "File restored successfuly",
            file
        });

    } catch (err) {
        console.error(err.message);
        return res.status(500).json({
            success: false,
            message: "Failed to restore file"
        })
    }
}
///later if an option for permanent delete is added update this controller
//empty trash(delete Permanently)
///Delete the file
export const deleteFile = async (req, res) => {
    const userId = req.user?.id ?? req.user?.Id ?? req.user?.userid ?? req.user?.userId;
    const fileId = req.params?.id;

    if (!userId) {
        return res.status(401).json({
            success: false,
            message: "Please login to continue"
        });
    }

    if (!fileId || !/^[1-9]\d*$/.test(fileId)) {
        return res.status(400).json({
            success: false,
            message: "Invalid file ID"
        });
    }

    try {
        const [rows] = await pool.query(
            `SELECT id, user_id, storage_path, file_size
            FROM files
            WHERE id = ? AND user_id = ? AND deleted_at IS NOT NULL`,
            [fileId, userId]
        );

        const file = rows[0];

        if (!file) {
            return res.status(404).json({
                success: false,
                message: "File not found"
            });
        }

        const uploadDirectory = path.resolve('uploads');
        const filePath = path.resolve(uploadDirectory, file.storage_path);

        // if (
        //     filePath === uploadDirectory ||
        //     !filePath.startsWith(uploadDirectory + path.sep)
        // ) {
        //     return res.status(400).json({
        //         success: false,
        //         message: "Invalid file storage path"
        //     });
        // }

        try {
            await fs.unlink(filePath);
        } catch (err) {
            if (err.code !== 'ENOENT') {
                throw err;
            }
        }
        const [result] = await pool.query(
            `DELETE FROM files
                WHERE id = ? AND user_id = ?`,
            [fileId, userId]
        );

        if (result.affectedRows !== 1) {
            return res.status(409).json({
                success: false,
                message: "File record could not be deleted"
            });
        }

        return res.status(200).json({
            success: true,
            message: "File deleted successfully",
            fileId: file.id
        });

    } catch (err) {

        console.error("File deletion failed:", err);

        return res.status(500).json({
            success: false,
            message: "Failed to delete the specified file. Please try again later."
        });
    }
};
// list your files ==> also here is where we set how we sort our files 
///search by file name
export const myFiles = async (req, res) => {
    try {
        const userId = req.user?.id ?? req.user?.Id ?? req.user?.userid ?? req.user?.userId;

        const sortBy = req.query.sort_by || 'created_at';
        const order = req.query.order || 'DESC';
        const searchQuery = typeof req.query.search === "string" ? req.query.search.trim() : "";

        const raw = req.query.type || '';
        const fileType = typeof (raw) === "string" ? raw.trim().toLowerCase() : "";

        const allowedColumns = {
            name: 'original_name',
            size: 'file_size',
            created_at: 'created_at'
        };

        const allowedTypes = Object.freeze({
            images: [
                'image/jpeg',
                'image/png',
                'image/gif',
                'image/webp',
                'image/bmp',
                'image/tiff',
                'image/avif'
            ],
            videos: [
                'video/mp4',
                'video/mpeg',
                'video/ogg',
                'video/webm',
                'video/quicktime',
                'video/x-msvideo',
                'video/x-flv',
                'video/x-matroska',
                'video/x-ms-wmv',
                'video/x-m4v'
            ],
            audio: [
                'audio/mpeg',
                'audio/wav',
                'audio/x-wav',
                'audio/ogg',
                'audio/x-m4a',
                'audio/mp4',
                'audio/aac',
                'audio/flac'
            ],
            files: [
                'application/pdf',
                'text/plain',
                'application/msword',
                'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                'application/rtf',
                'text/rtf',
                'application/vnd.oasis.opendocument.text',
                'application/vnd.ms-excel',
                'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                'application/vnd.oasis.opendocument.spreadsheet',
                'application/vnd.ms-powerpoint',
                'application/vnd.openxmlformats-officedocument.presentationml.presentation',
                'application/vnd.oasis.opendocument.presentation',
                'text/csv'
            ],
            zip: [
                'application/zip',
                'application/x-zip-compressed',
                'application/x-tar',
                'application/gzip',
                'application/x-gzip',
                'application/x-7z-compressed',
                'application/x-bzip2',
                'application/x-xz'
            ]
        });
        const categorySearch = searchQuery.toLowerCase();
        const knownMimeTypes = Object.values(allowedTypes).flat();

        const allowedOrders = ['ASC', 'DESC'];

        const dbSortColumn = allowedColumns[sortBy] || 'created_at';
        const dbOrder = allowedOrders.includes(order.toUpperCase()) ? order.toUpperCase() : 'ASC';

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "You must be logged in to continue"
            });
        }

        if (fileType) {
            if (!Object.prototype.hasOwnProperty.call(allowedTypes, fileType) && fileType !== "other") {
                return res.status(400).json({
                    success: false,
                    message: "Invalid type of file requested!"
                });
            }
        }

        const queryParams = [userId];
        const searchConditions = [];

        const addCategoryCondition = (category) => {
            if (category === "other") {
                searchConditions.push(
                    `(mime_type IS NULL OR mime_type NOT IN (${knownMimeTypes.map(() => "?").join(", ")}))`
                );
                queryParams.push(...knownMimeTypes);
                return;
            }

            const mimeTypes = allowedTypes[category];
            searchConditions.push(`mime_type IN (${mimeTypes.map(() => "?").join(", ")})`);
            queryParams.push(...mimeTypes);
        };

        if (Object.prototype.hasOwnProperty.call(allowedTypes, categorySearch) || categorySearch === "other") {
            addCategoryCondition(categorySearch);
        } else if (searchQuery) {
            searchConditions.push("original_name LIKE ?");
            queryParams.push(`%${searchQuery}%`);
        }

        if (fileType) {
            addCategoryCondition(fileType);
        }

        const searchSQL = searchConditions.length
            ? ` AND ${searchConditions.join(" AND ")}`
            : "";

        const [files] = await pool.query(
            `SELECT 
            id,
            original_name,
            storage_name,
            mime_type,
            file_size,
            created_at,
            deleted_at
                FROM files
                WHERE deleted_at IS NULL AND user_id = ?
                ${searchSQL}
                    ORDER BY ${dbSortColumn} ${dbOrder}`,
            queryParams
        );

        if (!files || files.length === 0) {
            return res.status(200).json({
                success: false,
                message: "No files uploaded yet"
            });
        }

        return res.status(200).json({
            success: true,
            message: "File retrieved successfully",
            count: files.length,
            files
        });

    } catch (err) {
        console.error(err.message);
        return res.status(500).json({
            success: false,
            message: "Failed to retrieve your files"
        });
    }
}

///Search fot the specific file
export const myFile = async (req, res) => {
    try {
        const userId = req.user?.id ?? req.user?.Id ?? req.user?.userid ?? req.user?.userId;
        const fileId = req.params?.id;

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "You must be logged in to continue"
            });
        }
        if (!fileId) {
            return res.status(401).json({
                success: false,
                message: "You must input a file id/name to look for"
            });
        }

        const [files] = await pool.query(
            `SELECT 
            id,
            original_name,
            storage_name,
            mime_type,
            file_size,
            created_at
                FROM files
                WHERE user_id = ? AND id = ?
                    ORDER BY created_at DESC`,
            [userId, fileId]

        );

        if (!files || files.length === 0) {
            return res.status(200).json({
                success: false,
                message: "No files uploaded yet"
            });
        }
        const file = files[0];

        return res.status(200).json({
            success: true,
            message: "File retrieved successfully",
            count: file.length,
            file
        });

    } catch (err) {
        console.error(err.message);
        return res.status(500).json({
            success: false,
            message: "Failed to retrieve your files"
        });
    }
}

///rename a file patch request
export const renameFile = async (req, res) => {
    try {
        const fileId = req.params?.id;
        const name = req.body?.name;
        const userId = req.user?.id ?? req.user?.Id ?? req.user?.userid ?? req.user?.userId;

        if (!/^[1-9]\d*$/.test(fileId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid file id"
            });
        }

        if (!name) {
            return res.status(400).json({
                success: false,
                message: "Invalid file name"
            });
        }

        const [rows] = await pool.query(
            `UPDATE files
                SET original_name = ?
                WHERE id = ? AND user_id = ?
                LIMIT 1`,
            [name, fileId, userId]
        );

        if (rows.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "failed to update the file name"
            });
        }
        const file = rows[0];

        return res.status(200).json({
            success: true,
            message: "File name update successful",
            file: file
        });

    } catch (err) {
        console.error(err.message);


        return res.status(500).json({
            success: false,
            message: "failed to update file name"
        });
        throw err;
    }

}
//download a file

export const downloadFile = async (req, res) => {
    try {
        const uploadFileDirectory = path.resolve(uploadDirectory, "file");
        const userId = req.user?.id ?? req.user?.Id ?? req.user?.userid ?? req.user?.userId;
        const fileId = req.params?.id;

        if (!/^[1-9]\d*$/.test(fileId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid file id supplied"
            });
        }

        const [files] = await pool.query(
            `SELECT 
                id,
                storage_name,
                original_name FROM files
                WHERE id = ? AND user_id = ? AND deleted_at IS NULL
                LIMIT 1`,
            [fileId, userId]
        );

        if (!files || files.length === 0) {
            return res.status(404).json({
                success: false,
                message: "File not found"
            });
        }

        const file = files[0];

        const safeStorageName = path.basename(file.storage_name);
        const filePath = path.resolve(uploadFileDirectory, safeStorageName);

        if (path.dirname(filePath) !== uploadFileDirectory) {
            return res.status(400).json({
                success: false,
                message: "Stored File is Invalid"
            });
        }
        /// Check if the file exists before initiating download
        //  try {
        //     await fs.promises.access(filePath, fs.constants.R_OK);
        // } catch {
        //     return res.status(404).json({
        //         success: false,
        //         message: "Stored file is unavailable"
        //     });
        // }
        console.log(filePath);
        console.log(safeStorageName);

        return res.download(filePath,
            path.basename(file.original_name),
            (err) => {
                if (err) {
                    if (res.headersSent) {
                        return next(err);
                    }

                    console.error("File download error:", err);

                    return res.status(500).json({
                        success: false,
                        message: "Unable to download the file"
                    });
                }
            }

        )

    } catch (err) {
        console.error("Download file error:", err);

        if (res.headersSent) {
            return next(err);
        }

        return res.status(500).json({
            success: false,
            message: "Unable to download the file"
        });
    }
}

///sorting by upload_date, file_size, or name.
export const sortFile = async (req, res) => {
    try {
        const sortBy = req.query.sortBy || 'created_at';
        const order = (req.query.order || 'desc').toLowerCase();

        const allowedColumns = ['name', 'file_size', 'created_at'];
        const allowedOrders = ['asc', 'desc'];

        if (!allowedColumns.includes(sortBy)) {
            return res.status(400).json({ error: 'Invalid sortBy column' });
        }
        if (!allowedOrders.includes(order)) {
            return res.status(400).json({ error: 'Invalid order direction' });
        }
        // 3. Construct the query using the validated parameters
        // (SQL column/order identifiers cannot be passed via dynamic placeholders '?', 
        // so we inject them after strict validation above)
        const sql = `SELECT name, file_size, created_at FROM file ORDER BY ${sortBy} ${order}`;

        const [rows] = await db.query(sql);

        // 4. Return the sorted files
        res.json(rows);
    } catch (err) {

    }
}

///add to favourites
export const addFavourite = async (req, res) => {
    const userId = req.user?.id ?? req.user?.Id ?? req.user?.userid ?? req.user?.userId;
    const fileId = req.params?.id;

    if (!userId) {
        return res.status(401).json({
            success: false,
            message: "Log in to continue"
        });
    }

    if (!/^[1-9]\d*$/.test(fileId)) {
        return res.status(400).json({
            success: false,
            message: "Invalid file id supplied"
        });
    }
    try {
        const [result] = await pool.query(
            `UPDATE files
                SET is_favorite = TRUE
                WHERE user_id = ? AND id = ?`,
            [userId, fileId]
        );

        if (result.affectedRows === 0) {

            cont[files] = await pool.query(
                `SELECT id, original_name FROM files
                    WHERE id = ? AND user_id = ?`,
                [fileId, userId]
            );

            if (files.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "File not found"
                });
            }
        }

        return res.status(200).json({
            success: true,
            message: "File added to favourites"
        });

    } catch (error) {
        console.error("Add favorite error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to add file to favorites"
        });
    }
}

export const removeFavourite = async (req, res) => {
    const userId = req.user?.id ?? req.user?.Id ?? req.user?.userid ?? req.user?.userId;
    const fileId = req.params?.id;

    if (!userId) {
        return res.status(401).json({
            success: false,
            message: "Log in to continue"
        });
    }

    if (!/^[1-9]\d*$/.test(fileId)) {
        return res.status(400).json({
            success: false,
            message: "Invalid file id supplied"
        });
    }
    try {

        const [rows] = await pool.query(
            `UPDATE files
                SET is_favorite = FALSE
                WHERE id = ? AND user_id = ?`,
            [fileId, userId]
        );

        if (rows.affectedRows === 0) {

            const [files] = await pool.query(
                `SELECT id original_name FROM files
                    WHERE id = ? AND user_id = ?`,
                [fileId, userId]
            );

            if (files.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "File not Found"
                });
            }
        }

        return res.status(200).json({
            success: false,
            message: "File removed from favourites"
        });

    } catch (error) {
        console.error("Remove favorite error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to remove file from favorites"
        });
    }
}

export const listFavourite = async (req, res) => {
    const userId = req.user?.id ?? req.user?.Id ?? req.user?.userid ?? req.user?.userId;

    if (!userId) {
        return res.status(401).json({
            success: false,
            message: "Log in to continue"
        });
    }

    try {
        const [rows] = await pool.query(
            `SELECT id, original_name, mime_type, created_at, updated_at, is_favorite FROM files
                WHERE user_id = ?
                    AND is_favorite = TRUE
                    AND deleted_at IS NULL`,
            [userId]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "There is nothing in your favourites list"
            });
        }

        const files = rows;

        return res.status(200).json({
            success: false,
            message: "Favourite files retrieved",
            favourites: files
        });

    } catch (error) {
        console.error("Unable o fetch favourites", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve files please try again"
        });
    }
}