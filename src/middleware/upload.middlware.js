import fs from "fs";
import multer from "multer";
import path from "path";

const dir = path.resolve(import.meta.dirname, '../uploads/avatar');

const allowedTypesImages = Object.freeze([
    'image/jpeg',
    'image/png',
    'image/gif'
]);

const allowedTypesFiles = Object.freeze([
    'application/pdf',
    'text/plain',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation'
]);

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

function sanitizeName(name) {
  const parsed = path.parse(name);
  
  const cleanName = parsed.name
    .replace(/[^a-zA-Z0-9-_]/g, '') // Remove everything except alphanumeric, dashes, and underscores
    .replace(/\s+/g, '_')           // Replace spaces with underscores
    .substring(0, 100);             // Enforce max length limit

  const cleanExt = parsed.ext.replace(/[^a-zA-Z0-9.]/g, ''); // Ensure extension is clean
  return `${cleanName}${cleanExt}`;
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        fs.mkdirSync(dir, { recursive: true });
        cb(null, dir);
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

export const uploadAvatar = multer({
    storage,
    fileFilter: filterImage,
    limits: {
        fileSize: 2 * 1024 * 1024,
        files: 1
    }

}).single("upload-profile");
// const multer = ({ storage, filterImage })

export const uploadFile = multer({
    storage,
    fileFilter: filterFile,
    limits: {
        fileSize: 50 * 1024 * 1024,
        files: 1

    }
}).single('file');