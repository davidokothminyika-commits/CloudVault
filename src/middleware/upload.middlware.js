import fs from "fs";
import multer from "nulter";
import path from "path";

const dir = path.resolve('src/uploads/avatar');

const allowedTypesImages = Object.freeze[
    'images/jpeg',
    'images/png',
    'images/gif'
];

const allowedTypesFiles = Object.freeze[
    'application/pdf',
    'text/plain',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation'
];

function filterImage(req, file, cb) {
    if (allowedTypesImages.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Invalid Image type. '), false)
    }
}

function filterFile(req, file, cd) {
    if (allowedTypesFiles.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Invalid File type'), false);
    }
}


const storage = multer.diskStorage({
    destination: (req, file, cb) => {

        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir);
        }
        cb(null, dir);
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalName));
    }
});

export const uploadAvatar = multer({
    storage,
    filterImage,
    limits: {
        fileSize: 2 * 1024 * 1024,
        files: 1
    }

}).single("upload-profile");
// const multer = ({ storage, filterImage })