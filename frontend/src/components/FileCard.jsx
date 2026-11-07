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
import { extensionOf, formatBytes, formatRelative } from '../lib/format';

export default function FileCard({
  file,
  favourite,
  busy = false,
  onPreview,
  onDownload,
  onRename,
  onTrash,
  onToggleFavourite,
  onRestore,
  onDeleteForever,
  trashMode = false,
}) {
  const meta = metaFor(file.category);
  const Icon = meta.icon;

  const menuItems = trashMode
    ? [
        {
          key: 'restore',
          label: 'Restore file',
          icon: ArrowUturnLeftIcon,
          onSelect: () => onRestore?.(file),
        },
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
        {
          key: 'download',
          label: 'Download',
          icon: ArrowDownTrayIcon,
          onSelect: () => onDownload?.(file),
        },
        {
          key: 'rename',
          label: 'Rename',
          icon: PencilIcon,
          onSelect: () => onRename?.(file),
        },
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
    <article
      onClick={() => !trashMode && onPreview?.(file)}
      className={cn(
        'group relative flex flex-col rounded-xl border border-line bg-surface p-3.5 shadow-card transition-all duration-150',
        'hover:border-line-strong hover:shadow-raised',
        busy && 'pointer-events-none opacity-60',
        trashMode ? 'cursor-default' : 'cursor-pointer'
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <span className={cn('flex h-10 w-10 items-center justify-center rounded-lg', meta.tile)}>
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>

        <div className="flex items-center gap-0.5">
          {!trashMode ? (
            <button
              type="button"
              aria-label={favourite ? 'Remove from favourites' : 'Add to favourites'}
              aria-pressed={Boolean(favourite)}
              onClick={(event) => {
                event.stopPropagation();
                onToggleFavourite?.(file);
              }}
              className={cn(
                'inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors',
                favourite
                  ? 'text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-400/10'
                  : 'text-subtle hover:bg-sunken hover:text-fg'
              )}
            >
              <StarIcon className={cn('h-4 w-4', favourite && 'drop-shadow-[0_0_1px_rgba(0,0,0,0.15)]')} />
            </button>
          ) : null}

          <Menu items={menuItems} label={`Actions for ${file.name}`} trigger={EllipsisVerticalIcon} />
        </div>
      </div>

      <div className="mt-3 min-w-0">
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            if (!trashMode) onPreview?.(file);
          }}
          aria-label={`View details for ${file.name}`}
          className="block w-full text-left"
        >
          <span
            className="line-clamp-2 break-words text-[13.5px] font-medium leading-5 text-fg"
            title={file.name}
          >
            {file.name}
          </span>
        </button>
        <p className="mt-1 flex items-center gap-1.5 text-[12px] text-muted">
          <span className="truncate">{formatBytes(file.size)}</span>
          <span aria-hidden="true" className="text-line-strong">
            /
          </span>
          <span className="shrink-0">{formatRelative(file.updatedAt || file.createdAt)}</span>
        </p>
      </div>

      <div className="mt-3 flex items-center justify-between border-t border-line pt-2.5">
        <span className="truncate text-[11px] font-medium uppercase tracking-wide text-subtle">
          {extensionOf(file.name) || meta.label}
        </span>
        {trashMode ? (
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onRestore?.(file);
            }}
            className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11.5px] font-medium text-accent transition-colors hover:bg-accent-soft"
          >
            <ArrowUturnLeftIcon className="h-3 w-3" />
            Restore
          </button>
        ) : (
          <span className="text-[11.5px] text-subtle">{meta.label}</span>
        )}
      </div>
    </article>
  );
}
