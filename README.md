# ☁️ CloudVault

**CloudVault** is a personal cloud-storage web application. It is a full-stack file-storage platform built with **Node.js, Express, and MySQL** that lets users securely register/log in, upload files by category (documents, images, audio, video, archives), and manage them with search, sorting, favourites, a trash/recycle system, and permanent deletion.

The repository ships with two frontends:

- **`frontend/`** — the current dashboard: a **React 18 + Vite + Tailwind CSS v4** single-page app with light/dark theme, drag-and-drop uploads, and an in-memory demo mode.
- **`public/`** — the earlier vanilla **HTML / CSS / JavaScript** interface (Tailwind CLI), served directly by the Express server alongside profile and admin pages.

---

## 📑 Table of Contents

- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Prerequisites](#-prerequisites)
- [Getting Started](#-getting-started)
- [Environment Variables](#-environment-variables)
- [Database](#-database)
- [API Overview](#-api-overview)
- [Frontend](#-frontend)
- [Testing](#-testing)
- [Scripts](#-scripts)
- [Security Notes](#-security-notes)
- [License](#-license)

---

## ✨ Features

| Area            | Description                                                                                                             |
| --------------- | ----------------------------------------------------------------------------------------------------------------------- |
| 🔐 Auth         | Register and login with **JWT** access + refresh tokens, stored as **httpOnly cookies** (`cookie-parser`), plus logout.    |
| 📧 Password reset | Forgot-password flow with hashed codes/tokens persisted in `password_resets` and short expiry windows.                  |
| 📤 Uploads      | **Multer** disk storage with per-type multipart endpoints (files, images, audio, video, zip), UUID filenames, MIME/extension filtering, and per-type size limits. |
| 🗂 File management | List, search, sort (name / size / date), rename, download, and filter by category (image, video, audio, documents, archives, other). |
| ⭐ Favourites    | Mark and unmark files as favourites, list all favourites.                                                                 |
| 🗑 Trash         | Soft-delete to trash, browse/search the trash, restore files, then permanently delete (removes DB row **and** disk file).   |
| 👤 Profiles      | Create/fetch the signed-in user's profile with an avatar upload endpoint.                                                 |
| 🌗 Dual frontend | Legacy server-rendered-style static UI + modern React SPA with grid/list views, upload progress, toasts, and theme persistence. |
| 🛡 Page guards   | Protected HTML pages (`/dashboard`, `/profile`, `/admin`) are served only after `verifyToken` passes; public pages redirect is handled for API and HTML clients alike. |
| ✅ Tests         | Controller and middleware unit tests with Node's built-in `node:test` runner.                                             |

---

## 🚀 Tech Stack

**Backend**

![Node.js](https://img.shields.io/badge/Node.js-20+-339933?style=flat-square&logo=node.js&logoColor=white)
![Express 5](https://img.shields.io/badge/Express-5-000000?style=flat-square&logo=express&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-MariaDB%20compatible-4479A1?style=flat-square&logo=mysql&logoColor=white)
![ES Modules](https://img.shields.io/badge/JS-ESM%20Modules-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![JWT](https://img.shields.io/badge/Auth-JWT-orange?style=flat-square)
![Multer](https://img.shields.io/badge/Uploads-Multer-blue?style=flat-square)
![bcrypt](https://img.shields.io/badge/Hashing-bcrypt-006400?style=flat-square)
![Tailwind v4](https://img.shields.io/badge/TailwindCSS-4-CSS-38BDF8?style=flat-square&logo=tailwindcss&logoColor=white)

**Frontend (React SPA)**

![React 18](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-5-646CFF?style=flat-square&logo=vite&logoColor=white)
![Heroicons](https://img.shields.io/badge/Heroicons-Icons-111827?style=flat-square)

**Legacy UI**

![HTML5](https://img.shields.io/badge/HTML5-5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-Tailwind-1572B6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-Vanilla-F7DF1E?style=flat-square&logo=javascript&logoColor=black)

**Core dependencies**: `express` (v5), `mysql2/promise` (connection pool), `multer`, `jsonwebtoken`, `bcrypt`, `cookie-parser`, `cors`, `dotenv`, `deep-email-validator`.
**Dev tooling**: `nodemon`, `concurrently`, Tailwind CLI, `node:test`.

---

## 🧱 Project Structure

```
upload file/
├── src/
│   ├── server.js                 # Express app: CORS, cookies, static UI, page routing
│   ├── config/
│   │   ├── db.js                 # MySQL/MariaDB pool + connection test
│   │   └── storage.js            # Upload root directory (UPLOAD_DIR or ~/cloudVault/uploads)
│   ├── routes/
│   │   ├── index.js              # Mounts auth, users, profile, refresh, file routes under /api
│   │   ├── file.route.js         # Upload/list/trash/favourite/download endpoints
│   │   ├── profile.Routes.js     # Profile create/fetch + avatar upload
│   │   └── refreshToken.route.js # Access-token refresh endpoint
│   ├── controllers/
│   │   ├── auth.controller.js        # Register / login (bcrypt, JWT cookies)
│   │   ├── generateToken.controller.js
│   │   ├── logout.controller.js
│   │   ├── passwordReset.controller.js # Forgot password → validation code → reset
│   │   ├── file.controller.js        # Upload, list, search, rename, trash, favourites...
│   │   ├── profiles.Controller.js
│   │   └── users.controller.js
│   ├── middleware/
│   │   ├── auth.middleware.js        # verifyToken (JWT from `token` cookie)
│   │   ├── upload.middleware.js      # Multer filters/storage per type + limits
│   │   ├── upload.middlware.js       # Avatar upload helper
│   │   ├── roles.middleware.js       # Role-based access helper
│   │   └── errorHandler.middleware.js
│   └── uploads/avatar/           # Sample avatars served at /uploads/avatar
├── frontend/                     # React 18 + Vite + Tailwind v4 SPA (cloudvault-ui)
│   ├── vite.config.js            # Proxies /api → http://localhost:5000
│   └── src/
│       ├── App.jsx, main.jsx
│       ├── components/           # Dashboard, AuthScreen, UploadDialog, FileList, ...
│       ├── hooks/                # useWorkspace, useTheme
│       └── lib/                  # api client, demo mode, formatting, visuals
├── public/                       # Legacy vanilla UI + Tailwind build (output.css)
│   ├── index.html, dashboard.html, admin-dashboard.html, ...
│   ├── pages/auth/               # login, register, forgot/reset password
│   ├── components/               # header, sidebar, upload, profile modals
│   └── js/                       # Page scripts wired to the API
├── test/                         # node:test suites (auth, files, profile, upload, reset)
├── database/
│   └── dump-uploadFiles-*.sql    # MariaDB schema + seed dump of the uploadFiles DB
├── postman/                      # Workspace globals for API collections
└── package.json                  # Backend scripts and dependencies
```

---

## ✅ Prerequisites

| Tool    | Version (suggested)                     |
| ------- | ---------------------------------------- |
| Node.js | 18+ (20+ recommended)                    |
| npm     | 9+                                       |
| MySQL / MariaDB | Any current release (`mysql2` compatible) |

---

## 🛠 Getting Started

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd cloudvault
```

### 2. Install backend dependencies

```bash
npm install
```

### 3. Create the database

Create an empty database (the dump uses `uploadFiles` as the name):

```sql
CREATE DATABASE uploadFiles CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Then import the schema from the provided dump:

```bash
mysql -u <db_user> -p uploadFiles < database/dump-uploadFiles-*.sql
```

### 4. Configure environment variables

Create a `.env` file in the project root (see [Environment Variables](#-environment-variables)):

```env
APP_NAME=CloudVault
NODE_ENV=development

PORT=5000
HOST=localhost

DB_HOST=localhost
DB_PORT=3306
DB_USER=your_db_user
DB_PASSWORD=your_db_password
DB_NAME=uploadFiles

JWT_SECRET=super_long_access_token_secret
JWT_REFRESH_TOKEN_SECRET=super_long_refresh_token_secret
JWT_RESET_PASS=super_long_password_reset_secret

EXPIRES_IN=1h
COOKIE_SECRET=super_long_cookie_secret

# Optional: where uploaded files are stored
# UPLOAD_DIR=/absolute/path/to/cloudVault/uploads

# Optional: set to true when an SMTP mailer is wired in
MAIL_ENABLED=false
```

> **Tip:** Generate secrets with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`.

> ⚠️ **Port note:** the React SPA proxies `/api` to `http://localhost:5000`, so run the API on port `5000` (or change `API_PROXY_TARGET` in `frontend/vite.config.js`) for the dashboard to work out of the box.

### 5. Start the backend

```bash
npm run dev
```

This starts **nodemon** on the API and watches Tailwind for the legacy UI. The console confirms the DB connection and prints the server URL.

### 6. Run the React dashboard (optional, recommended)

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` — all API calls go through the Vite proxy, so no CORS changes are needed. The dashboard also has an in-memory **demo mode** ("Explore the demo workspace") that works without the API running.

### 7. Use the legacy vanilla UI (optional)

The Express server also serves the static app directly (default port `3000` unless `PORT` is set):

| URL                 | Description                              |
| ------------------- | ----------------------------------------- |
| `/`                 | Home page (public)                        |
| `/login` `/register`| Auth pages (public)                       |
| `/forgot-password` `/reset-password` | Password reset (public)   |
| `/dashboard` `/profile` `/admin` | **Protected** — requires a valid `token` cookie |

Production build for the Tailwind assets:

```bash
npm run build
```

---

## ⚙️ Environment Variables

| Variable                    | Used by        | Required | Description                                            |
| ---------------------------- | -------------- | -------- | ------------------------------------------------------- |
| `PORT`                       | server         | ✅        | HTTP port (use **5000** so the React proxy works).      |
| `HOST`                       | server         | —        | Displayed host name; defaults to `localhost`.           |
| `NODE_ENV`                   | global         | —        | `development` or `production` (controls cookie `secure` and mail mode). |
| `APP_NAME`                   | server         | —        | Banner name printed at startup.                         |
| `DB_HOST`                    | `config/db`    | ✅        | Database host.                                          |
| `DB_PORT`                    | `config/db`    | —        | Defaults to `3306`.                                     |
| `DB_USER` / `DB_PASSWORD`    | `config/db`    | ✅        | Database credentials.                                   |
| `DB_NAME`                    | `config/db`    | ✅        | Database name (e.g. `uploadFiles`).                     |
| `JWT_SECRET`                 | auth middleware/tokens | ✅ | Signing key for **access** tokens.               |
| `JWT_REFRESH_TOKEN_SECRET`   | refresh route  | ✅        | Signing key for **refresh** tokens (falls back to `JWT_SECRET`). |
| `JWT_RESET_PASS`             | password reset | ✅        | Signing key for password-reset tokens.                  |
| `EXPIRES_IN`                 | token generator| —        | Access-token TTL; defaults to `1h`.                     |
| `COOKIE_SECRET`              | server         | —        | Secret used by `cookie-parser` for signed cookies.      |
| `UPLOAD_DIR`                 | `config/storage` | —      | Upload root; defaults to `~/cloudVault/uploads`.        |
| `MAIL_ENABLED`               | server banner  | —        | `true` when SMTP mail delivery is configured.           |

**Frontend-only variables** (build time, in `frontend/`):

| Variable            | Purpose                                                        |
| ------------------- | --------------------------------------------------------------- |
| `VITE_API_URL`      | API base path/URL, defaults to `/api`.                          |
| `VITE_UPLOAD_FIELD` | Forces a single multipart field name on all upload routes.       |
| `API_PROXY_TARGET`  | Shell env: dev/preview proxy target (default `http://localhost:5000`). |

---

## 🗄 Database

Three main tables (see `database/dump-uploadFiles-*.sql` for the exact schema):

| Table             | Purpose                                                                 |
| ----------------- | ------------------------------------------------------------------------- |
| `users`           | Account records (bcrypt password hashes, roles).                          |
| `files`           | File metadata — `original_name`, `storage_name`, `storage_path`, `mime_type`, `file_size`, `deleted_at`, `is_favorite` — indexed per user with a `CASCADE` FK to `users`. |
| `password_resets` | Hashed reset tokens/verification codes with 15-minute expiry.             |

`files.deleted_at` powers the **trash** (soft delete): trash = set `deleted_at`, restore = clear it, permanent delete = remove the disk file and the row.

---

## 🔌 API Overview

All routes are mounted under **`/api`**. Auth state lives in httpOnly cookies, so clients send `credentials: 'include'` — no bearer headers needed.

### Auth

| Method | Endpoint                   | Auth     | Description                          |
| ------ | -------------------------- | -------- | ------------------------------------- |
| POST   | `/api/auth/register`       | —        | Create an account (validates email). |
| POST   | `/api/auth/login`          | —        | Set `token` + `refreshToken` cookies. |
| POST   | `/api/auth/refresh`        | —        | Rotate the access token.              |
| POST   | `/api/auth/logout`         | ✅        | Clear auth cookies.                   |
| POST   | `/api/auth/forgotPassword` | —        | Email a reset code.                   |
| POST   | `/api/auth/validatecode`   | —        | Verify the reset code.                |
| POST   | `/api/auth/reset-password` | —        | Set a new password.                   |

### Files (all ✅ protected)

| Method | Endpoint                            | Description                                    |
| ------ | ------------------------------------ | ----------------------------------------------- |
| POST   | `/api/files/file \| image \| audio \| zip \| video` | Upload (multipart, per-type limits: docs/images ≤ 50 MB, audio/video ≤ 100 MB, archives ≤ 500 MB) |
| GET    | `/api/files?sort_by=&order=&search=&type=` | List/search/sort (types: `images`, `videos`, `audio`, `files`, `zip`, `other`) |
| GET    | `/api/file/:id`                      | Single file details.                            |
| PATCH  | `/api/files/:id`                     | Rename (`{ "name": "..." }`).                   |
| GET    | `/api/files/:id/download/`           | Stream the file as a download.                  |
| DELETE | `/api/files/:id/trash`               | Move to trash (soft delete).                    |
| PATCH  | `/api/files/:id/restore`              | Restore from trash.                             |
| DELETE | `/api/files/:id/delete`              | Delete permanently (disk + row).                |
| GET    | `/api/files/trash?sort_by=&order=&search=` | List/search the trash.                    |
| PATCH  | `/api/files/:id/favourite`           | Add to favourites.                              |
| DELETE | `/api/files/:id/favourite`           | Remove from favourites.                         |
| GET    | `/api/files/favourite`               | List favourites.                                |

### Users & Profile

| Method | Endpoint                          | Auth | Description                         |
| ------ | ---------------------------------- | ---- | ------------------------------------ |
| GET    | `/api/users`                      | ✅   | List users.                          |
| POST   | `/api/users/username/:username`   | ✅   | Find a user by username.             |
| POST   | `/api/profile/me`                 | ✅   | Create a profile.                    |
| GET    | `/api/profile/me1`                | ✅   | Fetch the current profile.           |
| POST   | `/api/profile/create`             | ✅   | Create profile with an avatar upload.|

Responses follow a consistent shape: `{ success: boolean, message: string, ... }`, and failed writes roll back the DB transaction **and** clean up the disk file.

---

## 💻 Frontend

The React SPA (`frontend/`) covers the full library experience:

- **Library** with grid/list views, debounced server-side search, and sorting.
- **Upload dialog** with drag-and-drop, per-file progress, retries, and summary toasts — it picks the right multipart endpoint from the file's MIME type (`images`, `videos`, `audio`, `zip` → fallback `file`).
- **Favourites** and **Trash** views with restore/permanent delete.
- **Details panel**, storage meter, light/dark theme persisted in `localStorage`, and a server-free **demo mode** for exploring the UI.

Full details live in [`frontend/README.md`](frontend/README.md).

---

## 🧪 Testing

Tests use Node's built-in runner (`node:test`) and simulate requests with mock `req`/`res` objects:

```bash
npm test        # runs node --test on the test/ directory
```

Suites included: `auth.controller.test.js`, `file.controller.test.js`, `profile.controller.test.js`, `upload.middleware.test.js`, `passwordReset.controller.test.js`.

---

## 📜 Scripts

**Root**

| Script                 | Command                                  | What it does                              |
| ---------------------- | ----------------------------------------- | ------------------------------------------ |
| `npm run dev`          | `concurrently tailwind:watch + server`    | Tailwind watch + nodemon API restart.      |
| `npm run server`       | `nodemon ./src/server.js`                 | API only in dev mode.                      |
| `npm run build`        | Tailwind CLI minify                       | Build `public/dist/output.css`.            |
| `npm test`             | `node --test`                             | Run the test suites.                       |

**Frontend** (in `frontend/`): `npm run dev` (port 5173) · `npm run build` · `npm run preview` (port 4173).

---

## 🔒 Security Notes

- Passwords are hashed with **bcrypt**; emails are validated with `deep-email-validator`.
- Access/refresh/reset tokens are separate **JWTs with distinct secrets**, kept in **httpOnly cookies** (`secure` in production).
- Delete/restore/download operations are scoped to `req.user`, so users only touch their own files; storage paths are normalized to block traversal outside the upload directory.
- Uploads are filtered by extension **and** MIME type with per-category size caps.

---

## 📄 License

This project is for learning/personal use. Add your license of choice here (e.g. MIT).
