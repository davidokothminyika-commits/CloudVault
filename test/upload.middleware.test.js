import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
    filterAudio,
    filterFile,
    filterImage,
    filterVideos,
    filterZip
} from '../src/middleware/upload.middleware.js';

const validFiles = [
    [filterImage, 'photo.webp', 'image/webp'],
    [filterImage, 'photo.avif', 'application/octet-stream'],
    [filterAudio, 'track.mp3', 'audio/mpeg'],
    [filterAudio, 'track.aac', 'application/octet-stream'],
    [filterFile, 'report.docx', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
    [filterFile, 'sheet.xlsx', 'application/octet-stream'],
    [filterZip, 'archive.7z', 'application/x-7z-compressed'],
    [filterZip, 'archive.tar', 'application/x-tar'],
    [filterVideos, 'clip.mp4', 'video/mp4'],
    [filterVideos, 'clip.mkv', 'application/octet-stream']
];

describe('upload file filters', () => {
    for (const [filter, originalname, mimetype] of validFiles) {
        it(`accepts ${originalname}`, () => {
            let callbackCount = 0;
            filter({}, { originalname, mimetype }, (error, accepted) => {
                callbackCount += 1;
                assert.ifError(error);
                assert.equal(accepted, true);
            });
            assert.equal(callbackCount, 1);
        });
    }

    const invalidFiles = [
        [filterImage, 'photo.exe', 'application/octet-stream', 'INVALID_IMAGE_TYPE'],
        [filterAudio, 'track.exe', 'application/octet-stream', 'INVALID_AUDIO_TYPE'],
        [filterFile, 'report.exe', 'application/octet-stream', 'INVALID_FILE_TYPE'],
        [filterZip, 'archive.exe', 'application/octet-stream', 'INVALID_ZIP_TYPE'],
        [filterVideos, 'clip.exe', 'application/octet-stream', 'INVALID_VIDEO_TYPE']
    ];

    for (const [filter, originalname, mimetype, expectedCode] of invalidFiles) {
        it(`rejects unsupported ${originalname} as ${expectedCode}`, () => {
            let callbackCount = 0;
            filter({}, { originalname, mimetype }, (error, accepted) => {
                callbackCount += 1;
                assert.equal(accepted, undefined);
                assert.equal(error.code, expectedCode);
            });
            assert.equal(callbackCount, 1);
        });
    }
});
