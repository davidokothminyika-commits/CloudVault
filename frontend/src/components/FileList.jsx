import React from 'react';
import {
  ArrowDownTrayIcon,
  ArrowRightOnRectangleIcon,
  ArrowUturnLeftIcon,
  EllipsisVerticalIcon,
  PencilIcon,
  StarIcon,
  TrashIcon,
} from '@heroicons/react/24/solid';
import { Menu, cn } from './ui';
import { metaFor } from '../lib/visuals';
import { formatBytes, formatRelative, fileTypeLabel } from '../lib/format';

export default function FileList({
  files,
  favouriteIds,
  busyId,
  onPreview,
  onDownload,
  onRename,
  onTrash,
  onToggleFavourite,
  onRestore,
  onDeleteForever,
  trashMode = false,
}) {
  return (
    <div className="animate-in overflow-hidden rounded-xl border border-line bg-surface shadow-card">
      <div className="hidden grid-cols-[minmax(0,2.4fr)_minmax(0,1fr)_minmax(0,0.7fr)_minmax(0,1fr)_56px] items-center gap-4 border-b border-line bg-surface-muted px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wide text-subtle sm:grid">
        <span>Name</span>
        <span>Type</span>
        <span>Size</span>
        <span>Modified</span>
        <span className="sr-only">Actions</span>
      </div>

      <ul className="divide-y divide-line">
        {files.map((file) => {
          const meta = metaFor(file.category);
          const Icon = meta.icon;
          const favourite = favouriteIds.includes(file.id);
          const busy = busyId === file.id;

          const menuItems = trashMode
            ? [
                { key: 'restore', label: 'Restore file', icon: ArrowUturnLeftIcon, onSelect: () => onRestore?.(file) },
                { key: 'sep', separator: true },
                {
                  key: 'delete',
                  label: 'Delete permanently',
                  icon: TrashIcon,
                  tone: 'danger',
                  onSelect: () => onDeleteForever?.(file),
                },
              ]
            : [
                {
                  key: 'preview',
                  label: 'View details',
                  icon: ArrowRightOnRectangleIcon,
                  onSelect: () => onPreview?.(file),
                },
                { key: 'download', label: 'Download', icon: ArrowDownTrayIcon, onSelect: () => onDownload?.(file) },
                { key: 'rename', label: 'Rename', icon: PencilIcon, onSelect: () => onRename?.(file) },
                {
                  key: 'favourite',
                  label: favourite ? 'Remove from favourites' : 'Add to favourites',
                  icon: StarIcon,
                  onSelect: () => onToggleFavourite?.(file),
                },
                { key: 'sep', separator: true },
                {
                  key: 'trash',
                  label: 'Move to trash',
                  icon: TrashIcon,
                  tone: 'danger',
                  onSelect: () => onTrash?.(file),
                },
              ];

          return (
            <li
              key={file.id}
              className={cn(
                'grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-3 py-2.5 transition-colors sm:grid-cols-[minmax(0,2.4fr)_minmax(0,1fr)_minmax(0,0.7fr)_minmax(0,1fr)_56px] sm:gap-4 sm:px-4',
                'hover:bg-surface-muted',
                busy && 'pointer-events-none opacity-60'
              )}
            >
              <button
                type="button"
                onClick={() => !trashMode && onPreview?.(file)}
                className="flex min-w-0 items-center gap-3 text-left"
              >
                <span className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-lg', meta.tile)}>
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-[13px] font-medium text-fg">{file.name}</span>
                  <span className="mt-0.5 block truncate text-[11.5px] text-subtle sm:hidden">
                    {formatBytes(file.size)} / {formatRelative(file.updatedAt || file.createdAt)}
                  </span>
                </span>
              </button>

              <span className="hidden truncate text-[12.5px] text-muted sm:block">{fileTypeLabel(file)}</span>
              <span className="hidden text-[12.5px] tabular-nums text-muted sm:block">{formatBytes(file.size)}</span>
              <span className="hidden truncate text-[12.5px] text-muted sm:block">
                {formatRelative(file.updatedAt || file.createdAt)}
              </span>

              <div className="flex items-center justify-end gap-0.5">
                {!trashMode ? (
                  <button
                    type="button"
                    aria-label={favourite ? 'Remove from favourites' : 'Add to favourites'}
                    aria-pressed={Boolean(favourite)}
                    onClick={() => onToggleFavourite?.(file)}
                    className={cn(
                      'inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors',
                      favourite ? 'text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-400/10' : 'text-subtle hover:bg-sunken hover:text-fg'
                    )}
                  >
                    <StarIcon className="h-4 w-4" />
                  </button>
                ) : null}
                <Menu items={menuItems} label={`Actions for ${file.name}`} trigger={EllipsisVerticalIcon} />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
