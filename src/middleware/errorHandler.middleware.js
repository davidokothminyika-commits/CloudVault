
import multer from "multer";

export const errorHandler = (err, req, res, next) => {
    if (res.headersSent) {
        return next(err);
    }

    // Unsupported audio format from your custom filter
    if (err.code === "INVALID_AUDIO_TYPE") {
        return res.status(400).json({
            success: false,
            code: err.code,
            message: err.message
        });
    }
    if (err.code === "INVALID_FILE_TYPE") {
        return res.status(400).json({
            success: false,
            code: err.code,
            message: err.message
        });
    }
    if (err.code === "INVALID_VIDEO_TYPE") {
        return res.status(400).json({
            success: false,
            code: err.code,
            message: err.message
        });
    }
    if (err.code === "INVALID_ZIP_TYPE") {
        return res.status(400).json({
            success: false,
            code: err.code,
            message: err.message
        });
    }
    if (err.code === "INVALID_IMAGE_TYPE") {
        return res.status(400).json({
            success: false,
            code: err.code,
            message: err.message
        });
    }
    // Multer file-size limit
    if (err instanceof multer.MulterError) {
        if (err.code === "LIMIT_FILE_SIZE") {
            return res.status(413).json({
                success: false,
                code: err.code,
                message: "The uploaded file exceeds the allowed size."
            });
        }

        return res.status(400).json({
            success: false,
            code: err.code,
            message: "The uploaded file could not be processed."
        });
    }

    console.error("Server error:", err);

    return res.status(500).json({
        success: false,
        code: "INTERNAL_SERVER_ERROR",
        message: "Something went wrong while processing your request."
    });
};
