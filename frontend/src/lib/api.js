// The backend mounts its file routes under /api. In development the Vite server
// proxies that prefix to http://localhost:5000, so the default works with no env
// file. Set VITE_API_URL to an absolute URL for a different host or prefix.
const BASE_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/+$/, '');
const SESSION_KEY = 'cloudvault.session';

// The backend expects a different multipart field per upload route
// (multer .single('images') on /files/image, .single('videos') on /files/video, …).
const UPLOAD_FIELDS = {
  image: 'images',
  video: 'videos',
  audio: 'audio',
  archive: 'zip',
  other: 'file',
};
const UPLOAD_FIELD_OVERRIDE = import.meta.env.VITE_UPLOAD_FIELD || '';

export class ApiError extends Error {
  constructor(message, status = 0) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

// The API authenticates with an httpOnly `token` cookie set by /auth/login, so the
// browser holds the session and every call simply has to send credentials.
// The signed-in user is cached only to show a name in the header.
export const sessionStore = {
  get() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },
  set(user) {
    try {
      if (user) localStorage.setItem(SESSION_KEY, JSON.stringify(user));
      else localStorage.removeItem(SESSION_KEY);
    } catch {
      /* storage can be unavailable in private mode */
    }
  },
  clear() {
    try {
      localStorage.removeItem(SESSION_KEY);
    } catch {
      /* ignore */
    }
  },
};

const STATUS_MESSAGES = {
  400: 'The server rejected that request. Check the details and try again.',
  401: 'Your session has expired. Sign in again to continue.',
  403: 'You do not have permission to do that.',
  404: 'That item could not be found. It may have been removed already.',
  409: 'That name is already taken in this folder.',
  413: 'That file is too large to upload.',
  415: 'That file type is not supported.',
  422: 'Those details could not be saved. Check them and try again.',
  429: 'Too many requests. Wait a moment, then try again.',
  500: 'The server ran into a problem. Please try again.',
  502: 'The server could not be reached. Check the API URL and try again.',
  503: 'CloudVault is temporarily unavailable. Try again shortly.',
};

async function messageFrom(response) {
  try {
    const text = await response.text();
    if (!text) return '';
    try {
      const data = JSON.parse(text);
      return (
        data.message ||
        data.error ||
        data.msg ||
        data.detail ||
        (Array.isArray(data.errors) ? data.errors[0]?.message : '') ||
        ''
      );
    } catch {
      return text.length < 200 ? text : '';
    }
  } catch {
    return '';
  }
}

async function rawRequest(path, { method = 'GET', body, form, signal } = {}) {
  const headers = { Accept: 'application/json' };
  if (body !== undefined && !form) headers['Content-Type'] = 'application/json';

  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      credentials: 'include',
      body: form ? form : body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new ApiError(
      'Could not reach the CloudVault server. Check that the API is running and your connection is stable.',
      0
    );
  }

  if (response.status === 401) {
    sessionStore.clear();
    const detail = await messageFrom(response);
    throw new ApiError(detail || STATUS_MESSAGES[401], 401);
  }

  if (!response.ok) {
    const detail = await messageFrom(response);
    throw new ApiError(detail || STATUS_MESSAGES[response.status] || `Request failed (${response.status}).`, response.status);
  }

  if (response.status === 204) return null;

  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) return null;

  try {
    return await response.json();
  } catch {
    return null;
  }
}

// One silent refresh attempt: the API rotates the `token` cookie from the
// seven-day refresh cookie, then the original call is replayed.
async function refreshSession() {
  try {
    const payload = await rawRequest('/auth/refresh', { method: 'POST' });
    return Boolean(payload?.success);
  } catch {
    return false;
  }
}

async function request(path, options = {}, { retryAuth = true } = {}) {
  try {
    return await rawRequest(path, options);
  } catch (error) {
    if (error.status === 401 && retryAuth && (await refreshSession())) {
      return rawRequest(path, options);
    }
    throw error;
  }
}

export function categoryOf(type) {
  const value = String(type || '').toLowerCase();
  if (value.startsWith('image/')) return 'image';
  if (value.startsWith('video/')) return 'video';
  if (value.startsWith('audio/')) return 'audio';
  if (
    value.includes('zip') ||
    value.includes('rar') ||
    value.includes('tar') ||
    value.includes('gzip') ||
    value.includes('7z') ||
    value.includes('compressed')
  ) {
    return 'archive';
  }
  if (
    value.includes('pdf') ||
    value.startsWith('text/') ||
    value.includes('word') ||
    value.includes('sheet') ||
    value.includes('excel') ||
    value.includes('presentation') ||
    value.includes('powerpoint') ||
    value.includes('json') ||
    value.includes('csv')
  ) {
    return 'document';
  }
  return 'other';
}

function normalizeCategory(raw) {
  const explicit = String(raw.category || raw.kind || '').toLowerCase();
  if (['image', 'video', 'audio', 'archive', 'document', 'other'].includes(explicit)) {
    return explicit;
  }
  if (explicit === 'zip' || explicit === 'archive') return 'archive';
  if (explicit === 'file') return 'document';

  const fromMime = categoryOf(
    raw.mimetype || raw.mimeType || raw.mime_type || raw.type
  );
  if (fromMime !== 'other') return fromMime;

  const name = String(raw.name || raw.fileName || raw.filename || raw.originalname || raw.original_name || '');
  return categoryOf(name);
}

// The API returns snake_case rows (original_name, mime_type, file_size,
// is_favorite, deleted_at); other shapes are tolerated so the UI keeps working
// if the payloads change.
export function normalizeFile(raw = {}) {
  const id = String(raw.id ?? raw._id ?? raw.fileId ?? raw.uuid ?? '');
  const name =
    raw.original_name ??
    raw.originalName ??
    raw.name ??
    raw.fileName ??
    raw.filename ??
    raw.originalname ??
    'Untitled';
  const size = Number(raw.file_size ?? raw.fileSize ?? raw.size ?? raw.bytes ?? 0) || 0;

  return {
    id,
    name: String(name),
    mime: raw.mime_type || raw.mimetype || raw.mimeType || raw.type || '',
    category: normalizeCategory(raw),
    size,
    createdAt: raw.created_at || raw.createdAt || raw.uploadedAt || raw.uploadDate || null,
    updatedAt: raw.updated_at || raw.updatedAt || raw.created_at || null,
    favourite: Boolean(
      raw.is_favorite ??
        raw.favourite ??
        raw.isFavourite ??
        raw.favorite ??
        raw.isFavorite ??
        raw.starred
    ),
    trashed: Boolean(
      raw.deleted_at || raw.trashed || raw.inTrash || raw.isTrashed || raw.trashedAt || raw.deletedAt
    ),
    owner: raw.owner || raw.user || null,
    raw,
  };
}

function unwrapList(payload) {
  if (Array.isArray(payload)) return payload;
  if (!payload || typeof payload !== 'object') return [];
  const candidates = [payload.files, payload.data, payload.items, payload.results, payload.trash, payload.favourites];
  for (const candidate of candidates) {
    if (Array.isArray(candidate)) return candidate;
    if (candidate && typeof candidate === 'object') {
      for (const nested of [candidate.files, candidate.items, candidate.results, candidate.data]) {
        if (Array.isArray(nested)) return nested;
      }
    }
  }
  return [];
}

function unwrapFile(payload) {
  if (!payload || typeof payload !== 'object') return {};
  for (const key of ['file', 'data', 'item', 'result']) {
    if (payload[key] && typeof payload[key] === 'object' && !Array.isArray(payload[key])) {
      return payload[key];
    }
  }
  return payload;
}

function uploadEndpoint(file) {
  const category = categoryOf(file.type || file.name);
  if (category === 'image') return '/files/image';
  if (category === 'video') return '/files/video';
  if (category === 'audio') return '/files/audio';
  if (category === 'archive') return '/files/zip';
  return '/files/file';
}

function uploadField(file) {
  if (UPLOAD_FIELD_OVERRIDE) return UPLOAD_FIELD_OVERRIDE;
  return UPLOAD_FIELDS[categoryOf(file.type || file.name)] || 'file';
}

export function uploadFile(file, { onProgress, signal } = {}) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();

    xhr.open('POST', `${BASE_URL}${uploadEndpoint(file)}`);
    xhr.responseType = 'text';
    xhr.withCredentials = true;

    xhr.upload.onprogress = (event) => {
      if (!event.lengthComputable) return;
      onProgress?.(Math.round((event.loaded / event.total) * 100));
    };

    xhr.onload = () => {
      let payload = null;
      try {
        payload = xhr.responseText ? JSON.parse(xhr.responseText) : null;
      } catch {
        payload = null;
      }

      if (xhr.status === 401) {
        sessionStore.clear();
        reject(new ApiError(STATUS_MESSAGES[401], 401));
        return;
      }

      if (xhr.status < 200 || xhr.status >= 300) {
        const detail =
          payload?.message || payload?.error || payload?.msg || STATUS_MESSAGES[xhr.status];
        reject(new ApiError(detail || `Upload failed (${xhr.status}).`, xhr.status));
        return;
      }

      onProgress?.(100);
      // POST /files/* answers { uploaded_details: { id, originalFileName, … } }
      const details = payload?.uploaded_details || payload?.file || payload?.data || payload;
      const created = normalizeFile(
        details
          ? {
              id: details.id,
              file_size: details.fileSize ?? details.size,
              mime_type: details.mimetype ?? details.mime_type,
              original_name: details.originalFileName ?? details.original_name,
              ...details,
            }
          : {}
      );
      resolve({
        ...created,
        id: created.id || `local-${Date.now()}`,
        name: file.name || created.name,
        size: created.size || file.size,
        mime: file.type || created.mime,
        category: categoryOf(file.type || created.mime || file.name),
      });
    };

    xhr.onerror = () => reject(new ApiError('Upload failed because the network dropped. Try again.', 0));
    xhr.onabort = () => reject(new ApiError('Upload cancelled.', 0));
    xhr.ontimeout = () => reject(new ApiError('The upload timed out. Try again.', 0));

    signal?.addEventListener('abort', () => xhr.abort(), { once: true });

    const form = new FormData();
    form.append(uploadField(file), file, file.name);
    xhr.send(form);
  });
}

async function downloadFile(file) {
  let response;
  try {
    response = await fetch(`${BASE_URL}/files/${encodeURIComponent(file.id)}/download/`, {
      credentials: 'include',
    });
  } catch {
    throw new ApiError('Download failed because the server could not be reached.', 0);
  }

  if (response.status === 401) {
    sessionStore.clear();
    throw new ApiError(STATUS_MESSAGES[401], 401);
  }
  if (!response.ok) {
    throw new ApiError(STATUS_MESSAGES[response.status] || 'Download failed. Try again.', response.status);
  }

  const blob = await response.blob();
  if (!blob.size) {
    throw new ApiError('The server returned an empty file for this download.', 204);
  }

  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = file.name || 'download';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// GET /files and GET /files/trash accept sort_by (name|size|created_at, or
// name|size|deleted_at for trash), order (ASC|DESC), search and type.
// `search` doubles as a category switch on the API: images, videos, audio,
// files, zip and other filter by mime type instead of file name.
function listQuery({ search, sortBy, order, type } = {}) {
  const params = new URLSearchParams();
  if (sortBy) params.set('sort_by', sortBy);
  if (order) params.set('order', order);
  const term = typeof search === 'string' ? search.trim() : '';
  if (term) params.set('search', term);
  if (type) params.set('type', type);
  const qs = params.toString();
  return qs ? `?${qs}` : '';
}

export const api = {
  async listFiles({ search, sortBy, order, type, signal } = {}) {
    const payload = await request(`/files${listQuery({ search, sortBy, order, type })}`, { signal });
    return unwrapList(payload).map(normalizeFile).filter((file) => file.id);
  },

  async listTrash({ search, sortBy, order, signal } = {}) {
    const trashSort = ['name', 'size', 'deleted_at'].includes(sortBy) ? sortBy : 'deleted_at';
    const payload = await request(`/files/trash${listQuery({ search, sortBy: trashSort, order })}`, {
      signal,
    });
    return unwrapList(payload)
      .map((file) => ({ ...normalizeFile(file), trashed: true }))
      .filter((file) => file.id);
  },

  async listFavourites({ signal } = {}) {
    let payload;
    try {
      payload = await request('/files/favourite', { signal });
    } catch (error) {
      // GET /files/favourite answers 404 with "There is nothing in your
      // favourites list" when the list is empty — that is not an error here.
      if (error.status === 404) return [];
      throw error;
    }
    return unwrapList(payload)
      .map((file) => ({ ...normalizeFile(file), favourite: true }))
      .filter((file) => file.id);
  },

  async getFile(id, { signal } = {}) {
    const payload = await request(`/file/${encodeURIComponent(id)}`, { signal });
    return normalizeFile(unwrapFile(payload));
  },

  async rename(id, name) {
    const payload = await request(`/files/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: { name },
    });
    // PATCH answers 200 without a row here, so the caller keeps the name it sent.
    return payload?.file ? normalizeFile(payload.file) : null;
  },

  async trash(id) {
    await request(`/files/${encodeURIComponent(id)}/trash`, { method: 'DELETE' });
  },

  async deleteForever(id) {
    await request(`/files/${encodeURIComponent(id)}/delete`, { method: 'DELETE' });
  },

  async restore(id) {
    const payload = await request(`/files/${encodeURIComponent(id)}/restore`, { method: 'PATCH' });
    return payload?.file ? normalizeFile(payload.file) : null;
  },

  async addFavourite(id) {
    await request(`/files/${encodeURIComponent(id)}/favourite`, { method: 'PATCH' });
  },

  async removeFavourite(id) {
    await request(`/files/${encodeURIComponent(id)}/favourite`, { method: 'DELETE' });
  },

  download: downloadFile,
};

// Cookie-based auth: the server sets an httpOnly `token` cookie on login, so the
// UI never handles the JWT itself.
export const auth = {
  async login(email, password) {
    const payload = await rawRequest('/auth/login', {
      method: 'POST',
      body: { email: email.trim(), password },
    });
    if (!payload?.user) {
      throw new ApiError(payload?.message || 'That email and password did not match.', 401);
    }
    sessionStore.set(payload.user);
    return payload.user;
  },

  async register({ email, username, password, confirmPassword }) {
    const payload = await rawRequest('/auth/register', {
      method: 'POST',
      body: {
        email: email.trim(),
        username: username.trim(),
        password,
        confirPass: confirmPassword ?? password,
      },
    });
    return payload;
  },

  async logout() {
    try {
      await rawRequest('/auth/logout', { method: 'POST' });
    } catch {
      /* signing out locally still works if the call fails */
    }
    sessionStore.clear();
  },
};

export const config = { baseUrl: BASE_URL, uploadFields: UPLOAD_FIELDS };
