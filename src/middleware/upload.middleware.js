import fs from 'fs';
import multer from 'multer';
import { randomUUID } from 'node:crypto';
import path from 'path';
import { uploadDirectory } from '../config/storage.js';

const fileDir = path.join(uploadDirectory, "file");
// const fil1eDir = path.resolve('../../uploads/file');

const allowedImages = Object.freeze({
    extensions: [
        'jpeg',
        'jpg',
        '.png',
        'gif',
        '.webp'
    ],
    mimetypes: [
        'image/jpeg',
        'image/png',
        'image/gif',
        'image/webp'
        ]
});

const allowedMusic = Object.freeze({
    extensions: [
        '.mp3',
        '.wav',
        '.ogg',
        '.m4a',
        '.flac'
    ],
    mimetypes: [
        'audio/mpeg',
        'audio/wav',
        'audio/ogg',
        'audio/x-m4a',
        'audio/flac',
        
    ]
});

const allowedFiles = Object.freeze({
    extenstions: [
        '.pdf',
        '.txt',
        '.doc',
        '.docx'
    ],
    mimetypes: [
        'application/pdf', 
        'text/plain', 
        'application/msword', 
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ]
});
// const fileExt = file.extension.toLowerCase();
// const fileMime = file.mimetype;

const allowedZips = Object.freeze({
    extenstions: [
        '.zip',
        '.tar',
        '.gz',
        '.7z'
    ],
    mimetypes: [
        'application/zip', 
        'application/x-tar', 
        'application/gzip', 
        'application/x-7z-compressed'
    ]
});


export const filterImage = (req, file, cb) => {
    const fileExt = file.extension;
    const fileMime = file.mimetype;
    if(allowedImages.extensions.includes(fileExt) && allowedImages.mimetypes.includes(fileMime)) {
        cb(null, true);
    } else {
        cb(new Error("Invalid image type uploaded"), false);
    }
};

export const filterMusic = (req, file, cb)  => {
    const fileExt = file.extension;
    const fileMime = file.mimetype;

    if(allowedMusic.extensions.includes(fileExt) && allowedMusic.extensions.mimetypes.includes(fileMime)) {
        cb(null, true);
    } else {
        cb(new Error(`Invalid music file Uploaded, the extenstion ${file.extenstion} is dissallowed`), false);
    }
};

export const filterZip = (req, file, cb) => {
    const fileExt = file.extension;
    const fileMime = file.mimetype;

    if (allowedZips.extenstions.includes(fileExt) && allowedZips.mimetypes.includes(fileMime)) {
        cb(null, true);
    } else {
        cb(new Error(`Invalid zip file Uploaded, the extenstion ${file.extenstion} ${file.mimetype} is dissallowed`), false);
    }
}

export const filterFile = (req, file, cb) => {
    const fileExt = file.extension;
    const fileMime = file.mimetype;

    if (allowedFiles.extenstions.includes(fileExt) || allowedFiles.mimetypes.includes(fileMime)) {
        cb(null, true);
    } else {
        cb(new Error(`Invalid type of file Uploaded, the extenstion ${file.extenstion} ${file.mimetype} is dissallowed`), false);
    }
};

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        fs.mkdirSync(fileDir, {recursive: true});
        cb(null, fileDir);
    },
    filename: (req, file, cb) => {
        const name = randomUUID() + path.extname(file.originalname);
        cb(null, name);
    }
});

export const uploadFile = multer({
    storage,
    fileFilter: filterFile,
    limits: {
        fileSize: 50 * 1024 *1024,
        files: 1
    }
}).single('file');