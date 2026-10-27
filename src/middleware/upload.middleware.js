import fs from 'fs';
import multer from 'multer';
import { randomUUID } from 'node:crypto';
import path from 'path';
import { uploadDirectory } from '../config/storage.js';

const fileDir = path.join(uploadDirectory, "file");
const videoDir = path.join(uploadDirectory, "video");
const audioDir = path.join(uploadDirectory, "audio");
const zipDir = path.join(uploadDirectory, "zipfiles");
const imageDir = path.join(uploadDirectory, "images");
// const fil1eDir = path.resolve('../../uploads/file');

const allowedImages = Object.freeze({
    extensions: [
        '.jpeg',
        '.jpg',
        '.png',
        '.gif',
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

const allowedVideos = Object.freeze({
  extension: [
    '.mp4',
    '.mpeg',
    '.ogv',
    '.webm',
    '.mov',
    '.avi',
    '.flv'
],
  mimetypes: [
    'video/mp4',
    'video/mpeg',
    'video/ogg',
    'video/webm',
    'video/quicktime',
    'video/x-msvideo',
    'video/x-flv'
]
  
});

const getFileExt = (file) => path.extname(file.originalname).toLowerCase();

export const filterVideos = (req, file, cb) => {
    const videoMime = file.mimetype;
    const videoExt = getFileExt(file);

    if(allowedVideos.includes.mimetype(videoMime) && allowedVideos.includes.extension(videoExt)) {
        cb(null, true);
    } else {
        cb(new Error("Invalid Video file uploaded"), false);
    }

}
export const filterImage = (req, file, cb) => {
    const fileExt = getFileExt(file);
    const fileMime = file.mimetype;
    if(allowedImages.extensions.includes(fileExt) && allowedImages.mimetypes.includes(fileMime)) {
        cb(null, true);
    } else {
        cb(new Error("Invalid image type uploaded"), false);
    }
};

export const filterAudio = (req, file, cb)  => {
    const fileExt = getFileExt(file);
    const fileMime = file.mimetype;

    if(allowedMusic.extensions.includes(fileExt) && allowedMusic.extensions.mimetypes.includes(fileMime)) {
        cb(null, true);
    } else {
        cb(new Error(`Invalid music file Uploaded, the extenstion ${file.extenstion} is dissallowed`), false);
    }
};

export const filterZip = (req, file, cb) => {
    const fileExt = getFileExt(file);
    const fileMime = file.mimetype;

    if (allowedZips.extenstions.includes(fileExt) && allowedZips.mimetypes.includes(fileMime)) {
        cb(null, true);
    } else {
        cb(new Error(`Invalid zip file Uploaded, the extenstion ${file.extenstion} ${file.mimetype} is dissallowed`), false);
    }
}

export const filterFile = (req, file, cb) => {
    const fileExt = getFileExt(file);
    const fileMime = file.mimetype;

    if (allowedFiles.extenstions.includes(fileExt) || allowedFiles.mimetypes.includes(fileMime)) {
        cb(null, true);
    } else {
        cb(new Error(`Invalid type of file Uploaded, the extenstion ${file.extenstion} ${file.mimetype} is dissallowed`), false);
    }
};

const vidStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        fs.mkdirSync(videoDir, {recursive: true});
        cb(null, videoDir);
    },
    filename: (req, file, cb) => {
        const name = randomUUID() + path.extname(file. originalname);
        cb(null, name);
    }
});

const imgStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        fs.mkdirSync(imageDir, {recursive: true});
        cb(null, imageDir);
    },
    filename: (req, file, cb) => {
        const name = randomUUID() + path.extname(file.originalname);
        cb(null, name);
    }
});

const AudioStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        fs.mkdirSync(audioDir, {recursive: true});
        cb(null, audioDir);
    },
    filename: (req, file, cb) => {
        const name = randomUUID() + path.extname(file.originalname);
        cb(null, name);
    }
});

const zipStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        fs.mkdirSync(zipDir, {recursive : true}),
        cb(null, zipDir);
    },
    filename: (req, file, cb) => {
        const name = randomUUID()+ path.extname(file.originalname);
        cb(null, name);
    }
});

const fileStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        fs.mkdirSync(fileDir, {recursive: true});
        cb(null, fileDir);
    },
    filename: (req, file, cb) => {
        const name = randomUUID() + path.extname(file.originalname);
        cb(null, name);
    }
});

export const uploadVideo = multer({
    storage:vidStorage,
    fileFilter: filterVideos,
    limits:{
        fileSize: 100 * 1024 * 1024,
        files: 3
    }
}).array('videos');

export const uploadImg = multer({
    storage:imgStorage,
    fileFilter: filterImage,
    limits: {
        fileSize: 50 * 1024 *1024,
        files: 3
    }
}).array('images');

export const uploadAudio = multer({
    storage:AudioStorage,
    fileFilter: filterAudio,
    limits:{
        fileSize: 100 * 1024 * 1024,
        files: 3
    }
}).array('audio');

export const uploadZip = multer({
    storage:zipStorage,
    fileFilter: filterZip,
    limits: {
        fileSize: 50 * 1024 *1024,
        files: 3
    }
}).array('zip');

export const uploadFile = multer({
    storage:fileStorage,
    fileFilter: filterFile,
    limits: {
        fileSize: 50 * 1024 *1024,
        files: 3
    }
}).array('file');
