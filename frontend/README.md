# CloudVault

A React + Tailwind dashboard for the CloudVault file API. Plain JavaScript, Vite, React 18, Tailwind v4 and Heroicons. No gradients, no emoji, light and dark themes that survive a reload.

## Run it

The API runs on `http://localhost:5000` and mounts its routes under `/api`, so no configuration is needed:

```bash
npm install
npm run dev               # http://localhost:5173
```

Everything the UI requests is relative to `/api`, and the Vite dev (and preview) server proxies that prefix to `http://localhost:5000`. That keeps the browser on a single origin, so the backend needs no CORS setup and no token juggling across ports.

Build for production with `npm run build`. When `dist` is served by the same host as the API, the relative `/api` base keeps working; otherwise set `VITE_API_URL` to the absolute API URL at build time.

### Environment

| Variable            | Purpose                                                                                   |
| ------------------- | ----------------------------------------------------------------------------------------- |
| `VITE_API_URL`      | API base path or URL. Defaults to `/api`.                                                 |
| `VITE_UPLOAD_FIELD` | Optional override that forces one multipart field name on every upload route.             |
| `API_PROXY_TARGET`  | Dev/preview proxy target, defaults to `http://localhost:5000`. Shell env only.            |

## Signing in

`verifyToken` reads the `token` cookie, so the app signs in with email and password against `POST /auth/login`. The server sets `token` and `refreshToken` as httpOnly cookies and the browser sends them with every request (`credentials: 'include'`), which means the UI never touches the JWT. A `401` triggers one silent `POST /auth/refresh` before the app falls back to the sign-in screen. Signing out calls `POST /auth/logout`, which clears both cookies.

There is a **Create account** toggle for the moments when the database has no users yet; it posts to `/auth/register` and returns to the sign-in form.

There is also an **Explore the demo workspace** button. Demo mode keeps everything in memory so the interface can be reviewed without a server. Downloads are disabled there by design, because no bytes are stored.

## Endpoint coverage

| UI action              | Request                                          |
| ---------------------- | ------------------------------------------------ |
| Sign in                | `POST /auth/login` with `{ "email", "password" }` |
| Create account         | `POST /auth/register`                            |
| Refresh session        | `POST /auth/refresh`                             |
| Sign out               | `POST /auth/logout`                              |
| Load library           | `GET /files?sort_by=&order=&search=&type=`       |
| Load favourites        | `GET /files/favourite`                           |
| Load trash             | `GET /files/trash?sort_by=&order=&search=`       |
| File details           | `GET /file/:id`                                  |
| Upload (by file type)  | `POST /files/file \| image \| audio \| zip \| video` |
| Download               | `GET /files/:id/download/`                       |
| Rename                 | `PATCH /files/:id` with `{ "name": "..." }`      |
| Move to trash          | `DELETE /files/:id/trash`                        |
| Restore                | `PATCH /files/:id/restore`                       |
| Delete permanently     | `DELETE /files/:id/delete`                       |
| Add favourite          | `PATCH /files/:id/favourite`                     |
| Remove favourite       | `DELETE /files/:id/favourite`                    |

Uploads pick the endpoint from the file's MIME type (`image/*`, `video/*`, `audio/*`, archives) and fall back to `/files/file`. Each route expects its own multipart field, so the client sends `images`, `videos`, `audio`, `zip` and `file` respectively — a single field name would make multer answer `Unexpected field`. Downloads are fetched with the session cookie and saved through a blob URL.

Search and sorting are server-side. The search box sends `search`, which `myFiles` matches against the file name or, for `images`, `videos`, `audio`, `files`, `zip` and `other`, against the mime type. The sort menu sends `sort_by=created_at|name|size` with `order=ASC|DESC` (trash uses `deleted_at`). Typing is debounced by ~280 ms.

## What is in the interface

- **Library** with grid and list views, sorting, search, and counts per section.
- **Favourites** and **Trash** views with restore and permanent delete.
- **Upload dialog** with drag and drop, per-file progress, retry for failed files and a summary toast.
- **Details panel** with metadata and row actions.
- **Storage meter** derived from the files returned by the API (5 GB reference plan).
- **Toasts** for every success and failure, plus inline form errors and a full retry state when the library cannot load.
- **Theme** toggles light/dark, is stored in `localStorage`, and an inline head script applies the saved theme before the first paint. On a first visit the system preference is resolved once and saved, so the app reopens exactly as it was launched.

## Structure

```
index.html                 theme bootstrap + app entry
src/App.jsx                auth gate, session handling, theme wiring
src/components/Dashboard   layout, filters, actions and dialogs
src/components/ui.jsx      button, modal, menu, spinner primitives
src/lib/api.js             fetch/XHR client, error messages, normalisation
src/lib/demo.js            in-memory demo workspace
src/hooks/useWorkspace.js  data loading and mutations
src/index.css              theme tokens, base styles, animations
```

## Notes

- The API answers with snake_case rows (`original_name`, `mime_type`, `file_size`, `is_favorite`, `deleted_at`), so responses are normalised before they reach the UI. A library that is empty comes back as `200 { success: false, message: "No files uploaded yet" }` and an empty favourites list as `404`; both are treated as empty lists rather than errors.
- Toasts surface the server's own message when it sends one, otherwise a status-specific message.
- The storage limit is a display constant; adjust `STORAGE_LIMIT` in `src/hooks/useWorkspace.js` to match your plan.
