import fs from 'fs';
import multer from 'multer';
import randomUUID from 'node:crypto';
import path from 'path';

const dir = path.resolve('../../uploads/file');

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
    if(allowedImages.extensions.includes(file.extension) && allowedImages.mimetypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error("Invalid image type uploaded"), false);
    }
};

export const filterMusic = (req, file, cb)  => {
    if(allowedMusic.extensions.includes(file.extension.toLowercase()) && allowedMusic.extensions.mimetypes.includes(file.mimetype.toLowercase())) {
        cb(null, true);
    } else {
        cb(new Error(`Invalid music file Uploaded, the extenstion ${file.extenstion} is dissallowed`), false);
    }
};

export const filterZip = (req, file, cb) => {
    if (allowedZips.extenstions.includes(file.extension.toLowerCase()) && allowedZips.mimetypes.includes(file.mimetype.toLowercase())) {
        cb(null, true);
    } else {
        cb(new Error(`Invalid zip file Uploaded, the extenstion ${file.extenstion} ${file.mimetype} is dissallowed`), false);
    }
}

export const filterFile = (req, file, cb) => {
    if (allowedFiles.extenstions.includes(file.extension) && allowedFiles.mimetypes.includes(file.mimetypes.toLowerCase())) {
        cb(null, true);
    } else {
        cb(new Error(`Invalid type of file Uploaded, the extenstion ${file.extenstion} ${file.mimetype} is dissallowed`), false);
    }
};

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        fs.mkdirSync(dir, {recursive: true});
        cb(null, dir);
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
        fileSize: 5 * 1024 *1024,
        files: 1
    }
}).single('file');