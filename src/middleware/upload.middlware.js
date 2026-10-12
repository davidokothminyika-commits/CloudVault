import fs from "fs";
import multer from "nulter";
import path from "path";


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

export function filterImage(req, file, cb) {
    if (allowedTypesImages.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Invalid Image type. '), false)
    }
}

export function filterFile(req, file, cd) {
    if (allowedTypesFiles.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Invalid File type'), false);
    }
}


const storage = multer.diskStorage({
    destination: (req, file, cb) => {

        const dir = 'uploads';
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir);

            cb(null, dir);
        }
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originaName));
    }
})