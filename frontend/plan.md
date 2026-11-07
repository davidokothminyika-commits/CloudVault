you are going to create a ui for the following backend endpoints with react inside this current folder, use vanilla js and not typescript,,, the following are the endpoint for the backend....................

```
router.post('/files/file', verifyToken, uploadFile, upload1File);///files upload
router.post('/files/audio', verifyToken, uploadAudio, upload1File);
router.post('/files/image', verifyToken, uploadImg, upload1File);
router.post('/files/zip', verifyToken, uploadZip, upload1File);
router.post('/files/video', verifyToken, uploadVideo, upload1File);

router.delete('/files/:id/trash', verifyToken, trashFile);///trash
router.delete('/files/:id/delete', verifyToken, deleteFile);
router.get('/files/trash', verifyToken, listTrash);
router.patch('/files/:id/restore', verifyToken, restoreTrash);

router.get('/files', verifyToken, myFiles);///file listing
router.get('/file/:id', verifyToken, myFile);
router.get('/files/:id/download/', verifyToken, downloadFile);

router.patch('/files/:id', verifyToken, renameFile);

router.patch('/files/:id/favourite', verifyToken, addFavourite);///favourites
router.delete('/files/:id/favourite', verifyToken, removeFavourite);
router.get('/files/favourite', verifyToken, listFavourite);
```

Designa a stunning interface with tailwind and support for both light and dark mode allowing the browser to save the initial state of the theme when it was launched initially,
stricly do not use gradients and emojis in the design and or rather use icons from react icons or fontawesome you can also use a template from shacnui to design the ui
make the ux be absolute with clean error handling and correct messaging, when you traverse to the initial folder that is where the backend stays, but you only design the interfaces for this, clean nice dashboard for this file app known as CloudVault
