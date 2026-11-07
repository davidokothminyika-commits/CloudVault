import React, { useEffect } from 'react';
import {
  ArrowDownTrayIcon,
  ArrowUturnLeftIcon,
  PencilIcon,
  StarIcon,
  TrashIcon,
  XMarkIcon,
} from '@heroicons/react/24/solid';
import { Button, IconButton, Spinner, cn } from './ui';
import { metaFor } from '../lib/visuals';
import { fileTypeLabel, formatBytes, formatDate, formatRelative } from '../lib/format';

function DetailRow({ label, value }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2">
      <dt className="shrink-0 text-[12px] text-subtle">{label}</dt>
      <dd className="min-w-0 break-words text-right text-[12.5px] font-medium text-fg">{value}</dd>
    </div>
  );
}

export default function PreviewPanel({
  file,
  favourite,
  loading = false,
  trashMode = false,
  onClose,
  onDownload,
  onRename,
  onTrash,
  onToggleFavourite,
  onRestore,
  onDeleteForever,
}) {
  useEffect(() => {
    if (!file) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [file, onClose]);

  if (!file) return null;

  const meta = metaFor(file.category);
  const Icon = meta.icon;

  return (
    <>
      <button
        type="button"
        aria-label="Close details"
        onClick={onClose}
        className="fixed inset-0 z-30 bg-overlay/40 backdrop-blur-[1px] xl:hidden"
        tabIndex={-1}
      />

      <aside
        className="animate-panel fixed inset-y-0 right-0 z-40 flex w-full max-w-[400px] flex-col border-l border-line bg-surface shadow-float xl:static xl:z-0 xl:h-full xl:shadow-none"
        aria-label="File details"
      >
        <div className="flex h-16 shrink-0 items-center justify-between gap-2 border-b border-line px-4">
          <h2 className="text-[13.5px] font-semibold text-fg">File details</h2>
          <IconButton label="Close details" icon={XMarkIcon} onClick={onClose} />
        </div>

        <div className="flex-1 overflow-y-auto">
          <div className="flex flex-col items-center border-b border-line px-5 py-7">
            <span
              className={cn(
                'flex h-16 w-16 items-center justify-center rounded-2xl border border-line shadow-card',
                meta.tile
              )}
            >
              <Icon className="h-8 w-8" aria-hidden="true" />
            </span>
            <h3 className="mt-4 max-w-full break-words text-center text-[14px] font-semibold leading-5 text-fg">
              {file.name}
            </h3>
            <p className="mt-1 text-[12px] text-muted">
              {formatBytes(file.size)} / {fileTypeLabel(file)}
            </p>
            {loading ? (
              <span className="mt-2 inline-flex items-center gap-1.5 text-[11.5px] text-subtle">
                <Spinner className="h-3 w-3" />
                Refreshing details
              </span>
            ) : null}
          </div>

          <div className="px-5 py-4">
            <p className="text-[10.5px] font-semibold uppercase tracking-wider text-subtle">Metadata</p>
            <dl className="mt-1 divide-y divide-line">
              <DetailRow label="Type" value={fileTypeLabel(file)} />
              <DetailRow label="Size" value={formatBytes(file.size)} />
              <DetailRow label="Uploaded" value={formatDate(file.createdAt)} />
              <DetailRow label="Modified" value={formatRelative(file.updatedAt || file.createdAt)} />
              <DetailRow label="Favourite" value={favourite ? 'Yes' : 'No'} />
              <DetailRow label="Status" value={trashMode ? 'In trash' : 'Active'} />
            </dl>
          </div>

          <div className="px-5 pb-5">
            <p className="text-[10.5px] font-semibold uppercase tracking-wider text-subtle">Actions</p>
            <div className="mt-2 space-y-2">
              {trashMode ? (
                <>
                  <Button variant="primary" className="w-full" onClick={() => onRestore?.(file)}>
                    <ArrowUturnLeftIcon className="h-4 w-4" aria-hidden="true" />
                    Restore file
                  </Button>
                  <Button variant="secondary" className="w-full" onClick={() => onDownload?.(file)}>
                    <ArrowDownTrayIcon className="h-4 w-4" aria-hidden="true" />
                    Download a copy
                  </Button>
                  <Button variant="danger-ghost" className="w-full" onClick={() => onDeleteForever?.(file)}>
                    <TrashIcon className="h-4 w-4" aria-hidden="true" />
                    Delete permanently
                  </Button>
                </>
              ) : (
                <>
                  <Button variant="primary" className="w-full" onClick={() => onDownload?.(file)}>
                    <ArrowDownTrayIcon className="h-4 w-4" aria-hidden="true" />
                    Download
                  </Button>
                  <Button variant="secondary" className="w-full" onClick={() => onRename?.(file)}>
                    <PencilIcon className="h-4 w-4" aria-hidden="true" />
                    Rename
                  </Button>
                  <Button variant="secondary" className="w-full" onClick={() => onToggleFavourite?.(file)}>
                    <StarIcon
                      className={cn('h-4 w-4', favourite ? 'text-amber-500' : 'text-subtle')}
                      aria-hidden="true"
                    />
                    {favourite ? 'Remove from favourites' : 'Add to favourites'}
                  </Button>
                  <Button variant="danger-ghost" className="w-full" onClick={() => onTrash?.(file)}>
                    <TrashIcon className="h-4 w-4" aria-hidden="true" />
                    Move to trash
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
