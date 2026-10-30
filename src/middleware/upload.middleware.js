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
        '.webp',
        '.bmp',
        '.tif',
        '.tiff',
        '.avif'
    ],
    mimetypes: [
        'image/jpeg',
        'image/png',
        'image/gif',
        'image/webp',
        'image/bmp',
        'image/tiff',
        'image/avif'
        ]
});

const allowedMusic = Object.freeze({
    extensions: [
        '.mp3',
        '.wav',
        '.ogg',
        '.m4a',
        '.flac',
        '.aac'
    ],
    mimetypes: [
        'audio/mpeg',
        'audio/wav',
        'audio/x-wav',
        'audio/ogg',
        'audio/x-m4a',
        'audio/mp4',
        'audio/aac',
        'audio/flac'
    ]
});

const allowedFiles = Object.freeze({
    extensions: [
        '.pdf',
        '.txt',
        '.doc',
        '.docx',
        '.rtf',
        '.odt',
        '.xls',
        '.xlsx',
        '.ods',
        '.ppt',
        '.pptx',
        '.odp',
        '.csv'
    ],
    mimetypes: [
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
    ]
});
// const fileExt = file.extension.toLowerCase();
// const fileMime = file.mimetype;

const allowedZips = Object.freeze({
    extensions: [
        '.zip',
        '.tar',
        '.gz',
        '.7z',
        '.tgz',
        '.bz2',
        '.xz'
    ],
    mimetypes: [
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

const allowedVideos = Object.freeze({
  extensions: [
    '.mp4',
    '.mpeg',
    '.ogv',
    '.webm',
    '.mov',
    '.avi',
    '.flv',
    '.mkv',
    '.wmv',
    '.m4v'
],
  mimetypes: [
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
]
  
});

const getFileExt = (file) => path.extname(file.originalname).toLowerCase();

const createFileFilter = (allowedTypes, code, message) => (req, file, cb) => {
    const fileExt = getFileExt(file);
    if (allowedTypes.extensions.includes(fileExt) || allowedTypes.mimetypes.includes(file.mimetype)) {
        return cb(null, true);
    }

    const error = new Error(message);
    error.code = code;
    return cb(error);
};

export const filterVideos = createFileFilter(
    allowedVideos,
    "INVALID_VIDEO_TYPE",
    "Unsupported video format. Please upload a supported video file."
);

export const filterImage = createFileFilter(
    allowedImages,
    "INVALID_IMAGE_TYPE",
    "Unsupported image format. Please upload a supported image file."
);

export const filterAudio = createFileFilter(
    allowedMusic,
    "INVALID_AUDIO_TYPE",
    "Unsupported audio format. Please upload a supported audio file."
);

export const filterZip = createFileFilter(
    allowedZips,
    "INVALID_ZIP_TYPE",
    "Unsupported zip format. Please upload a supported archive file."
);

export const filterFile = createFileFilter(
    allowedFiles,
    "INVALID_FILE_TYPE",
    "Unsupported file format. Please upload a supported document."
);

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
    }
}).single('videos');

export const uploadImg = multer({
    storage:imgStorage,
    fileFilter: filterImage,
    limits: {
        fileSize: 50 * 1024 *1024,
    }
}).single('images');

export const uploadAudio = multer({
    storage:AudioStorage,
    fileFilter: filterAudio,
    limits:{
        fileSize: 100 * 1024 * 1024,
    }
}).single('audio');

export const uploadZip = multer({
    storage:zipStorage,
    fileFilter: filterZip,
    limits: {
        fileSize: 500 * 1024 *1024,
    }
}).single('zip');

export const uploadFile = multer({
    storage:fileStorage,
    fileFilter: filterFile,
    limits: {
        fileSize: 50 * 1024 * 1024,
    }
}).single('file');
