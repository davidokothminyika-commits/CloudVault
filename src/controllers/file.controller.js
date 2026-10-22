import { unlink } from "node:fs/promises";
import pool from '../config/db.js';

////later add a controller to uload multiple files
export const upload1File = async (req, res) => {
    let connection;
    let transactionStarted = false;
    let uploadedFilePath;

    try{
        const userId = req.user?.userId ?? req.user?.userid ?? req.user?.id;
        console.log(`From file controller... the user id uploading file is ${userId}`)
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

    } catch(err) {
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
            success:false,
            message: "The file failed to upload try again later"
        });
    } finally {
        connection?.release();
    }
}
///Delete the file
export const deleteFile = async (req, res) => {

}

///Search fot the specific file