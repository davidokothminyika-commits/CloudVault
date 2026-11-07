import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { api, uploadFile } from '../lib/api';
import { demoApi, demoSeed } from '../lib/demo';

const STORAGE_LIMIT = 5 * 1024 * 1024 * 1024; // 5 GB plan, used for the storage meter

// The sort menu maps onto the API's sort_by/order query pair.
const SORT_QUERY = {
  recent: { sortBy: 'created_at', order: 'DESC' },
  name: { sortBy: 'name', order: 'ASC' },
  size: { sortBy: 'size', order: 'DESC' },
};

export function useWorkspace({ mode, onUnauthorized, search = '', sort = 'recent' }) {
  const seeded = useMemo(() => (mode === 'demo' ? demoSeed() : null), [mode]);

  const [items, setItems] = useState(seeded ? seeded.items : []);
  const [trash, setTrash] = useState(seeded ? seeded.trash : []);
  const [favouriteIds, setFavouriteIds] = useState(seeded ? seeded.favouriteIds : []);
  const [status, setStatus] = useState(seeded ? 'ready' : 'loading');
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  // Debounce typing so the search box does not fire a request per keystroke.
  const [debouncedSearch, setDebouncedSearch] = useState(search);
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 280);
    return () => clearTimeout(timer);
  }, [search]);

  const { sortBy, order } = SORT_QUERY[sort] || SORT_QUERY.recent;

  const unauthorizedRef = useRef(onUnauthorized);
  unauthorizedRef.current = onUnauthorized;

  const client = mode === 'demo' ? demoApi : api;

  const fetchAll = useCallback(
    async ({ signal } = {}) => {
      if (mode === 'demo') {
        const [active, trashed, favourites] = await Promise.all([
          demoApi.listFiles(),
          demoApi.listTrash(),
          demoApi.listFavourites(),
        ]);
        return { active, trashed, favourites };
      }

      const [active, trashed, favourites] = await Promise.all([
        api.listFiles({ search: debouncedSearch, sortBy, order, signal }),
        api.listTrash({ search: debouncedSearch, sortBy, order, signal }),
        api.listFavourites({ signal }),
      ]);
      return { active, trashed, favourites };
    },
    [mode, debouncedSearch, sortBy, order]
  );

  const load = useCallback(
    async ({ signal, silent = false } = {}) => {
      if (!silent) setRefreshing(true);
      try {
        const { active, trashed, favourites } = await fetchAll({ signal });
        if (signal?.aborted) return;

        const ids = new Set(favourites.map((file) => file.id));
        setItems(active.map((file) => ({ ...file, favourite: file.favourite || ids.has(file.id) })));
        setTrash(trashed);
        setFavouriteIds(Array.from(ids));
        setError(null);
        setStatus('ready');
      } catch (loadError) {
        if (loadError.name === 'AbortError') return;
        setError(loadError);
        setStatus((previous) => (previous === 'ready' ? 'ready' : 'error'));
        if (loadError.status === 401) unauthorizedRef.current?.(loadError);
        throw loadError;
      } finally {
        if (!signal?.aborted) setRefreshing(false);
      }
    },
    [fetchAll]
  );

  useEffect(() => {
    const controller = new AbortController();
    load({ signal: controller.signal }).catch(() => {});
    return () => controller.abort();
  }, [load]);

  const refresh = useCallback(async () => {
    try {
      await load();
    } catch (refreshError) {
      if (refreshError.status === 401) return;
      throw refreshError;
    }
  }, [load]);

  const uploadMany = useCallback(
    async (files, { onProgress, onSettled } = {}) => {
      const created = [];
      const failures = [];

      for (let index = 0; index < files.length; index += 1) {
        const file = files[index];
        try {
          const result =
            mode === 'demo'
              ? await demoApi.upload(file, { onProgress: (percent) => onProgress?.(index, percent) })
              : await uploadFile(file, { onProgress: (percent) => onProgress?.(index, percent) });

          created.push(result);
          onSettled?.(index, null, result);
        } catch (uploadError) {
          failures.push({ file, error: uploadError });
          onSettled?.(index, uploadError, null);
          if (uploadError.status === 401) {
            unauthorizedRef.current?.(uploadError);
            throw uploadError;
          }
        }
      }

      if (created.length) {
        setItems((previous) => {
          const known = new Set(previous.map((file) => file.id));
          const fresh = created.filter((file) => !known.has(file.id));
          return [...fresh, ...previous];
        });
      }

      return { created, failures };
    },
    [mode]
  );

  const renameFile = useCallback(
    async (id, name) => {
      const trimmed = name.trim();
      if (!trimmed) throw new Error('Enter a name before saving.');

      const updated = await client.rename(id, trimmed);
      const patch = (list) =>
        list.map((file) => (file.id === id ? { ...file, name: trimmed, ...(updated?.name ? { name: updated.name } : {}) } : file));

      setItems(patch);
      setTrash(patch);
      return updated;
    },
    [client]
  );

  const moveToTrash = useCallback(
    async (file) => {
      await client.trash(file.id);
      setItems((previous) => previous.filter((item) => item.id !== file.id));
      setTrash((previous) => [{ ...file, trashed: true }, ...previous.filter((item) => item.id !== file.id)]);
      setFavouriteIds((previous) => previous.filter((id) => id !== file.id));
    },
    [client]
  );

  const restoreFile = useCallback(
    async (file) => {
      const restored = await client.restore(file.id);
      const next = { ...file, ...(restored || {}), trashed: false };
      setTrash((previous) => previous.filter((item) => item.id !== file.id));
      setItems((previous) => [next, ...previous.filter((item) => item.id !== file.id)]);
      if (next.favourite) setFavouriteIds((previous) => Array.from(new Set([...previous, next.id])));
    },
    [client]
  );

  const deleteForever = useCallback(
    async (file) => {
      await client.deleteForever(file.id);
      setTrash((previous) => previous.filter((item) => item.id !== file.id));
      setItems((previous) => previous.filter((item) => item.id !== file.id));
      setFavouriteIds((previous) => previous.filter((id) => id !== file.id));
    },
    [client]
  );

  const emptyTrash = useCallback(async () => {
    const targets = [...trash];
    if (!targets.length) return { removed: 0, failures: [] };

    const removed = [];
    const failures = [];

    for (const file of targets) {
      try {
        await client.deleteForever(file.id);
        removed.push(file.id);
        setTrash((previous) => previous.filter((item) => item.id !== file.id));
      } catch (deleteError) {
        failures.push({ file, error: deleteError });
        if (deleteError.status === 401) {
          unauthorizedRef.current?.(deleteError);
          break;
        }
      }
    }

    if (removed.length) {
      setFavouriteIds((previous) => previous.filter((id) => !removed.includes(id)));
    }

    return { removed: removed.length, failures };
  }, [client, trash]);

  const toggleFavourite = useCallback(
    async (file) => {
      const isFavourite = favouriteIds.includes(file.id);
      if (isFavourite) {
        await client.removeFavourite(file.id);
        setFavouriteIds((previous) => previous.filter((id) => id !== file.id));
        setItems((previous) => previous.map((item) => (item.id === file.id ? { ...item, favourite: false } : item)));
      } else {
        await client.addFavourite(file.id);
        setFavouriteIds((previous) => Array.from(new Set([...previous, file.id])));
        setItems((previous) => previous.map((item) => (item.id === file.id ? { ...item, favourite: true } : item)));
      }
      return !isFavourite;
    },
    [client, favouriteIds]
  );

  const download = useCallback(async (file) => {
    await client.download(file);
  }, [client]);

  const storage = useMemo(() => {
    const used = items.reduce((total, file) => total + (file.size || 0), 0);
    const limit = Math.max(STORAGE_LIMIT, used);
    const percentage = limit ? Math.min(100, Math.round((used / limit) * 100)) : 0;
    return {
      used,
      limit,
      percentage,
      label: used > 0 && percentage === 0 ? '<1%' : `${percentage}%`,
    };
  }, [items]);

  const trashedSize = useMemo(
    () => trash.reduce((total, file) => total + (file.size || 0), 0),
    [trash]
  );

  return {
    mode,
    status,
    error,
    refreshing,
    items,
    trash,
    favouriteIds,
    storage,
    trashedSize,
    refresh,
    uploadMany,
    renameFile,
    moveToTrash,
    restoreFile,
    deleteForever,
    emptyTrash,
    toggleFavourite,
    download,
  };
}
