import React, { useCallback, useMemo, useState } from 'react';
import {
  ArrowPathIcon,
  ArrowsUpDownIcon,
  ChevronDownIcon,
  CloudArrowUpIcon,
  ExclamationTriangleIcon,
  FolderIcon,
  ListBulletIcon,
  MagnifyingGlassIcon,
  StarIcon,
  TableCellsIcon,
  TrashIcon,
} from '@heroicons/react/24/solid';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import FileCard from './FileCard';
import FileList from './FileList';
import EmptyState from './EmptyState';
import UploadDialog from './UploadDialog';
import RenameDialog from './RenameDialog';
import ConfirmDialog from './ConfirmDialog';
import PreviewPanel from './PreviewPanel';
import { Button, IconButton, Spinner, cn } from './ui';
import { useToast } from './Toasts';
import { useWorkspace } from '../hooks/useWorkspace';
import { api } from '../lib/api';
import { formatBytes, formatCount } from '../lib/format';

const VIEW_KEY = 'cloudvault.view';

const SECTION_COPY = {
  files: {
    title: 'All files',
    emptyTitle: 'Your library is empty',
    emptyBody: 'Upload your first file and it will show up here, ready to preview, rename or share.',
  },
  favourites: {
    title: 'Favourites',
    emptyTitle: 'No favourites yet',
    emptyBody: 'Star the files you reach for most and they will be one click away from here.',
  },
  trash: {
    title: 'Trash',
    emptyTitle: 'Trash is empty',
    emptyBody: 'Files you move to trash land here first, so nothing is lost by accident.',
  },
};

const SEARCH_CATEGORIES = {
  images: 'image',
  image: 'image',
  videos: 'video',
  video: 'video',
  audio: 'audio',
  files: 'document',
  zip: 'archive',
  archive: 'archive',
  other: 'other',
};

function sortFiles(files, sort) {
  const copy = [...files];
  if (sort === 'name') {
    return copy.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
  }
  if (sort === 'size') {
    return copy.sort((a, b) => (b.size || 0) - (a.size || 0));
  }
  return copy.sort((a, b) => {
    const left = new Date(b.updatedAt || b.createdAt || 0).getTime();
    const right = new Date(a.updatedAt || a.createdAt || 0).getTime();
    return left - right;
  });
}

function StatCard({ icon: Icon, label, value, footnote, chart }) {
  return (
    <div className="rounded-xl border border-line bg-surface px-4 py-3 shadow-card sm:p-4">
      <div className="flex items-center justify-between gap-3 sm:block">
        <div className="flex items-center gap-2 text-subtle">
          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="text-[11px] font-medium uppercase tracking-wide">{label}</span>
        </div>
        <p className="text-[18px] font-semibold leading-6 tracking-tight text-fg tabular-nums sm:mt-2 sm:text-[20px]">
          {value}
        </p>
      </div>
      {chart ? <div className="mt-2.5 hidden sm:block">{chart}</div> : null}
      <p className="mt-1.5 hidden text-[11.5px] leading-4 text-subtle sm:block">{footnote}</p>
    </div>
  );
}

function GridSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: 8 }).map((_, index) => (
        <div key={index} className="rounded-xl border border-line bg-surface p-3.5 shadow-card">
          <div className="h-10 w-10 animate-pulse rounded-lg bg-sunken" />
          <div className="mt-4 h-3 w-3/4 animate-pulse rounded bg-sunken" />
          <div className="mt-2 h-2.5 w-1/2 animate-pulse rounded bg-sunken" />
          <div className="mt-4 h-2.5 w-1/3 animate-pulse rounded bg-sunken" />
        </div>
      ))}
    </div>
  );
}

export default function Dashboard({ mode, theme, user, onToggleTheme, onSignOut }) {
  const toast = useToast();

  const [section, setSection] = useState('files');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('recent');
  const [view, setView] = useState(() => {
    try {
      return localStorage.getItem(VIEW_KEY) === 'list' ? 'list' : 'grid';
    } catch {
      return 'grid';
    }
  });
  const [navOpen, setNavOpen] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [renameTarget, setRenameTarget] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [confirmBusy, setConfirmBusy] = useState(false);
  const [preview, setPreview] = useState(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [busyId, setBusyId] = useState(null);

  const handleUnauthorized = useCallback(
    (error) => {
      toast.error('Session expired', error?.message || 'Connect again to keep working.');
      onSignOut({ expired: true });
    },
    [toast, onSignOut]
  );

  const workspace = useWorkspace({
    mode,
    onUnauthorized: handleUnauthorized,
    search: query,
    sort,
  });
  const trashMode = section === 'trash';

  const changeView = (next) => {
    setView(next);
    try {
      localStorage.setItem(VIEW_KEY, next);
    } catch {
      /* ignore */
    }
  };

  const selectSection = (key) => {
    setSection(key);
    setNavOpen(false);
    setQuery('');
    setPreview(null);
  };

  const list = useMemo(() => {
    const source = trashMode ? workspace.trash : workspace.items;
    let next = source;

    if (section === 'favourites') {
      next = next.filter((file) => workspace.favouriteIds.includes(file.id));
    }

    // The API's search box filters by name, except for these category words,
    // which it maps onto mime types. Mirroring that keeps the local list honest.
    const term = query.trim().toLowerCase();
    if (term) {
      const category = SEARCH_CATEGORIES[term];
      next = category
        ? next.filter((file) => file.category === category)
        : next.filter((file) => file.name.toLowerCase().includes(term));
    }

    // Live results arrive already sorted by the API; the demo workspace sorts here.
    return mode === 'live' ? next : sortFiles(next, sort);
  }, [mode, trashMode, workspace.trash, workspace.items, workspace.favouriteIds, section, query, sort]);

  const counts = {
    files: workspace.items.length,
    favourites: workspace.favouriteIds.length,
    trash: workspace.trash.length,
  };

  const copy = SECTION_COPY[section];

  const openPreview = async (file) => {
    setPreview(file);
    if (mode !== 'live') return;

    setPreviewLoading(true);
    try {
      const fresh = await api.getFile(file.id);
      setPreview((current) => (current && current.id === file.id ? { ...current, ...fresh } : current));
    } catch {
      /* the list already holds everything we need to show */
    } finally {
      setPreviewLoading(false);
    }
  };

  const handleDownload = async (file) => {
    setBusyId(file.id);
    try {
      await workspace.download(file);
      toast.success('Download started', `${file.name} is on its way.`);
    } catch (error) {
      if (error.status !== 401) toast.error('Download failed', error.message);
    } finally {
      setBusyId(null);
    }
  };

  const handleRename = async (id, name) => {
    await workspace.renameFile(id, name);
    setPreview((current) => (current && current.id === id ? { ...current, name } : current));
    toast.success('File renamed', `It is now called ${name}.`);
  };

  const handleFavourite = async (file) => {
    setBusyId(file.id);
    try {
      const added = await workspace.toggleFavourite(file);
      toast.success(added ? 'Added to favourites' : 'Removed from favourites', file.name);
      if (!added && section === 'favourites' && preview?.id === file.id) setPreview(null);
    } catch (error) {
      if (error.status !== 401) toast.error('Favourite not updated', error.message);
    } finally {
      setBusyId(null);
    }
  };

  const handleTrash = async (file) => {
    setBusyId(file.id);
    try {
      await workspace.moveToTrash(file);
      if (preview?.id === file.id) setPreview(null);
      toast.success('Moved to trash', `${file.name} can be restored from Trash.`);
    } catch (error) {
      if (error.status !== 401) toast.error('Could not move to trash', error.message);
    } finally {
      setBusyId(null);
    }
  };

  const handleRestore = async (file) => {
    setBusyId(file.id);
    try {
      await workspace.restoreFile(file);
      if (preview?.id === file.id) setPreview(null);
      toast.success('File restored', `${file.name} is back in your library.`);
    } catch (error) {
      if (error.status !== 401) toast.error('Could not restore file', error.message);
    } finally {
      setBusyId(null);
    }
  };

  const confirmAction = async () => {
    if (!confirm) return;
    setConfirmBusy(true);
    try {
      if (confirm.kind === 'empty') {
        const result = await workspace.emptyTrash();
        if (result.removed) {
          toast.success('Trash emptied', `${formatCount(result.removed, 'item')} permanently deleted.`);
        }
        if (result.failures.length) {
          toast.error(
            `${formatCount(result.failures.length, 'item')} could not be deleted`,
            result.failures[0].error?.message || 'Try again in a moment.'
          );
        }
      } else {
        await workspace.deleteForever(confirm.file);
        if (preview?.id === confirm.file.id) setPreview(null);
        toast.success('Deleted permanently', `${confirm.file.name} is gone for good.`);
      }
      setConfirm(null);
    } catch (error) {
      if (error.status !== 401) toast.error('Delete failed', error.message);
    } finally {
      setConfirmBusy(false);
    }
  };

  const handleRefresh = async () => {
    try {
      await workspace.refresh();
      toast.info('Library refreshed', 'Everything is up to date.');
    } catch (error) {
      if (error.status !== 401) toast.error('Refresh failed', error.message);
    }
  };

  const showStats = section === 'files' && workspace.status === 'ready';

  return (
    <div className="flex h-full">
      <div className="hidden lg:block">
        <Sidebar
          section={section}
          counts={counts}
          storage={workspace.storage}
          mode={mode}
          user={user}
          onSelect={selectSection}
          onUpload={() => setUploadOpen(true)}
          onSignOut={onSignOut}
        />
      </div>

      {navOpen ? (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setNavOpen(false)}
            className="absolute inset-0 bg-overlay backdrop-blur-[1px]"
            tabIndex={-1}
          />
          <div className="relative z-10 h-full animate-in">
            <Sidebar
              section={section}
              counts={counts}
              storage={workspace.storage}
              mode={mode}
              user={user}
              onSelect={selectSection}
              onUpload={() => {
                setNavOpen(false);
                setUploadOpen(true);
              }}
              onSignOut={onSignOut}
              onClose={() => setNavOpen(false)}
            />
          </div>
        </div>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          query={query}
          onQueryChange={setQuery}
          theme={theme}
          onToggleTheme={onToggleTheme}
          onUpload={() => setUploadOpen(true)}
          onOpenNav={() => setNavOpen(true)}
        />

        <div className="flex min-h-0 flex-1">
          <main className="min-w-0 flex-1 overflow-y-auto">
            <div className="mx-auto w-full max-w-[1280px] px-4 py-5 sm:px-5 lg:px-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="text-[17px] font-semibold tracking-tight text-fg">{copy.title}</h2>
                  <p className="mt-0.5 text-[12.5px] text-muted">
                    {section === 'trash'
                      ? 'Restore anything you still need, or delete it for good.'
                      : section === 'favourites'
                        ? 'Everything you starred, in one place.'
                        : 'Everything stored in your CloudVault workspace.'}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {trashMode && counts.trash > 0 ? (
                    <Button
                      variant="danger-ghost"
                      size="sm"
                      onClick={() => setConfirm({ kind: 'empty' })}
                    >
                      <TrashIcon className="h-4 w-4" aria-hidden="true" />
                      Empty trash
                    </Button>
                  ) : null}
                </div>
              </div>

              {showStats ? (
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <StatCard
                    icon={FolderIcon}
                    label="Files"
                    value={counts.files}
                    footnote={counts.files ? 'Everything in your library' : 'Nothing uploaded yet'}
                  />
                  <StatCard
                    icon={CloudArrowUpIcon}
                    label="Storage used"
                    value={formatBytes(workspace.storage.used)}
                    footnote={`${workspace.storage.label} of your ${formatBytes(workspace.storage.limit)} plan`}
                    chart={
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-sunken">
                        <div
                          className={cn(
                            'h-full rounded-full transition-all duration-500',
                            workspace.storage.percentage >= 90 ? 'bg-danger' : 'bg-accent'
                          )}
                          style={{ width: `${Math.max(workspace.storage.percentage, 2)}%` }}
                        />
                      </div>
                    }
                  />
                  <StatCard
                    icon={StarIcon}
                    label="Favourites"
                    value={counts.favourites}
                    footnote="Starred files, always in reach"
                  />
                </div>
              ) : null}

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-y border-line py-2.5">
                <div className="flex items-center gap-2 text-[12px] text-muted">
                  <span className="tabular-nums">
                    {formatCount(list.length, trashMode ? 'item' : 'file')}
                    {query.trim() ? ` matching “${query.trim()}”` : ''}
                  </span>
                  {workspace.refreshing ? <Spinner className="h-3 w-3 text-accent" /> : null}
                </div>

                <div className="flex items-center gap-2">
                  <div className="relative">
                    <ArrowsUpDownIcon
                      className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-subtle"
                      aria-hidden="true"
                    />
                    <select
                      value={sort}
                      onChange={(event) => setSort(event.target.value)}
                      aria-label="Sort files"
                      className="h-8 appearance-none rounded-lg border border-line bg-surface pl-8 pr-7 text-[12px] font-medium text-muted transition-colors hover:bg-surface-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                    >
                      <option value="recent">Newest first</option>
                      <option value="name">Name A-Z</option>
                      <option value="size">Largest first</option>
                    </select>
                    <ChevronDownIcon
                      className="pointer-events-none absolute right-2 top-1/2 h-3 w-3 -translate-y-1/2 text-subtle"
                      aria-hidden="true"
                    />
                  </div>

                  <div className="flex items-center gap-0.5 rounded-lg border border-line bg-surface-muted p-0.5">
                    <button
                      type="button"
                      onClick={() => changeView('grid')}
                      aria-label="Grid view"
                      aria-pressed={view === 'grid'}
                      className={cn(
                        'inline-flex h-7 w-7 items-center justify-center rounded-md transition-colors',
                        view === 'grid' ? 'bg-surface text-fg shadow-card' : 'text-subtle hover:text-fg'
                      )}
                    >
                      <TableCellsIcon className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => changeView('list')}
                      aria-label="List view"
                      aria-pressed={view === 'list'}
                      className={cn(
                        'inline-flex h-7 w-7 items-center justify-center rounded-md transition-colors',
                        view === 'list' ? 'bg-surface text-fg shadow-card' : 'text-subtle hover:text-fg'
                      )}
                    >
                      <ListBulletIcon className="h-4 w-4" />
                    </button>
                  </div>

                  <IconButton
                    label="Refresh library"
                    icon={ArrowPathIcon}
                    onClick={handleRefresh}
                    disabled={workspace.refreshing}
                    className="border-line bg-surface-muted hover:bg-sunken"
                  />
                </div>
              </div>

              <div className="mt-4">
                {workspace.status === 'error' ? (
                  <div className="rounded-xl border border-line bg-surface p-8 text-center shadow-card">
                    <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-danger-soft text-danger">
                      <ExclamationTriangleIcon className="h-6 w-6" aria-hidden="true" />
                    </span>
                    <h3 className="mt-4 text-[15px] font-semibold text-fg">We could not load your library</h3>
                    <p className="mx-auto mt-1.5 max-w-md text-[13px] leading-6 text-muted">
                      {workspace.error?.message || 'The server did not respond. Check the API URL and try again.'}
                    </p>
                    <div className="mt-5 flex flex-wrap justify-center gap-2">
                      <Button variant="primary" onClick={handleRefresh} loading={workspace.refreshing}>
                        Try again
                      </Button>
                      <Button variant="secondary" onClick={onSignOut}>
                        Back to connect
                      </Button>
                    </div>
                  </div>
                ) : workspace.status === 'loading' ? (
                  <GridSkeleton />
                ) : list.length === 0 ? (
                  query.trim() ? (
                    <EmptyState
                      icon={MagnifyingGlassIcon}
                      title="No matches"
                      description={`Nothing in ${copy.title.toLowerCase()} matches “${query.trim()}”. Try a different word or clear the search.`}
                      action={
                        <Button variant="secondary" onClick={() => setQuery('')}>
                          Clear search
                        </Button>
                      }
                    />
                  ) : (
                    <EmptyState
                      icon={section === 'favourites' ? StarIcon : section === 'trash' ? TrashIcon : FolderIcon}
                      title={copy.emptyTitle}
                      description={copy.emptyBody}
                      action={
                        section === 'files' ? (
                          <Button variant="primary" onClick={() => setUploadOpen(true)}>
                            <CloudArrowUpIcon className="h-4 w-4" aria-hidden="true" />
                            Upload files
                          </Button>
                        ) : null
                      }
                    />
                  )
                ) : view === 'grid' ? (
                  <div
                    className={cn(
                      'grid grid-cols-1 gap-3 sm:grid-cols-2',
                      preview ? 'lg:grid-cols-2 2xl:grid-cols-3' : 'lg:grid-cols-3 2xl:grid-cols-4'
                    )}
                  >
                    {list.map((file) => (
                      <FileCard
                        key={file.id}
                        file={file}
                        favourite={workspace.favouriteIds.includes(file.id)}
                        busy={busyId === file.id}
                        trashMode={trashMode}
                        onPreview={openPreview}
                        onDownload={handleDownload}
                        onRename={(target) => setRenameTarget(target)}
                        onTrash={handleTrash}
                        onToggleFavourite={handleFavourite}
                        onRestore={handleRestore}
                        onDeleteForever={(target) => setConfirm({ kind: 'delete', file: target })}
                      />
                    ))}
                  </div>
                ) : (
                  <FileList
                    files={list}
                    favouriteIds={workspace.favouriteIds}
                    busyId={busyId}
                    trashMode={trashMode}
                    onPreview={openPreview}
                    onDownload={handleDownload}
                    onRename={(target) => setRenameTarget(target)}
                    onTrash={handleTrash}
                    onToggleFavourite={handleFavourite}
                    onRestore={handleRestore}
                    onDeleteForever={(target) => setConfirm({ kind: 'delete', file: target })}
                  />
                )}
              </div>

              <p className="mt-8 pb-2 text-center text-[11px] text-subtle">
                {mode === 'demo'
                  ? 'Demo workspace / nothing leaves this browser'
                  : 'CloudVault / connected to your file API'}
              </p>
            </div>
          </main>

          {preview ? (
            <PreviewPanel
              file={preview}
              favourite={workspace.favouriteIds.includes(preview.id)}
              loading={previewLoading}
              trashMode={trashMode}
              onClose={() => setPreview(null)}
              onDownload={handleDownload}
              onRename={(target) => setRenameTarget(target)}
              onTrash={handleTrash}
              onToggleFavourite={handleFavourite}
              onRestore={handleRestore}
              onDeleteForever={(target) => setConfirm({ kind: 'delete', file: target })}
            />
          ) : null}
        </div>
      </div>

      <UploadDialog
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        onUpload={workspace.uploadMany}
      />

      <RenameDialog
        open={Boolean(renameTarget)}
        file={renameTarget}
        onClose={() => setRenameTarget(null)}
        onRename={handleRename}
      />

      <ConfirmDialog
        open={Boolean(confirm)}
        title={confirm?.kind === 'empty' ? 'Empty the trash?' : 'Delete this file permanently?'}
        description={
          confirm?.kind === 'empty'
            ? counts.trash === 1
              ? 'The only item in the trash will be deleted for good. This cannot be undone.'
              : `All ${formatCount(counts.trash, 'item')} in the trash will be deleted for good. This cannot be undone.`
            : `“${confirm?.file?.name || 'This file'}” will be removed from the server. This cannot be undone — restore is no longer possible after this step.`
        }
        confirmLabel={confirm?.kind === 'empty' ? 'Empty trash' : 'Delete permanently'}
        loading={confirmBusy}
        onConfirm={confirmAction}
        onClose={() => setConfirm(null)}
      />
    </div>
  );
}

