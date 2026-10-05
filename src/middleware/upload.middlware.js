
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
