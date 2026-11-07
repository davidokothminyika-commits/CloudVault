import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  CheckCircleIcon,
  CloudArrowUpIcon,
  ExclamationCircleIcon,
  PlusIcon,
  XMarkIcon,
} from '@heroicons/react/24/solid';
import { Button, Modal, cn } from './ui';
import { useToast } from './Toasts';
import { metaFor } from '../lib/visuals';
import { formatBytes } from '../lib/format';

let counter = 0;
const nextId = () => {
  counter += 1;
  return `upload-${counter}`;
};

export default function UploadDialog({ open, onClose, onUpload, contextLabel }) {
  const [items, setItems] = useState([]);
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);

  const inputRef = useRef(null);
  const itemsRef = useRef(items);
  const runningRef = useRef(false);
  const toast = useToast();

  itemsRef.current = items;

  const updateItem = useCallback((id, patch) => {
    setItems((previous) => previous.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  }, []);

  const processQueue = useCallback(async () => {
    if (runningRef.current) return;

    const next = itemsRef.current.find((item) => item.status === 'queued');
    if (!next) {
      setBusy(false);
      return;
    }

    runningRef.current = true;
    setBusy(true);
    updateItem(next.id, { status: 'uploading', progress: 0, error: null });

    try {
      const result = await onUpload([next.file], {
        onProgress: (_index, percent) => updateItem(next.id, { progress: percent }),
      });

      if (result.failures?.length) {
        const [failure] = result.failures;
        updateItem(next.id, { status: 'error', error: failure.error, progress: 0 });
        if (failure.error?.status === 401) {
          runningRef.current = false;
          setBusy(false);
          return;
        }
      } else {
        updateItem(next.id, { status: 'done', progress: 100 });
      }
    } catch (error) {
      updateItem(next.id, { status: 'error', error, progress: 0 });
    } finally {
      runningRef.current = false;
      processQueue();
    }
  }, [onUpload, updateItem]);

  const addFiles = useCallback(
    (fileList) => {
      const incoming = Array.from(fileList || []);
      if (!incoming.length) return;

      setItems((previous) => {
        const known = new Set(previous.map((item) => `${item.file.name}:${item.file.size}`));
        const additions = incoming
          .filter((file) => !known.has(`${file.name}:${file.size}`))
          .map((file) => ({
            id: nextId(),
            file,
            progress: 0,
            status: 'queued',
            error: null,
          }));
        return [...previous, ...additions];
      });
    },
    []
  );

  // Kick the queue whenever something new is waiting.
  useEffect(() => {
    if (!open) return;
    const waiting = items.some((item) => item.status === 'queued');
    if (waiting && !runningRef.current && !busy) processQueue();
  }, [items, open, busy, processQueue]);

  // Report a summary once nothing is left in flight.
  const reportedRef = useRef(false);
  useEffect(() => {
    if (!open) {
      reportedRef.current = false;
      return;
    }
    const settled = items.length > 0 && items.every((item) => item.status === 'done' || item.status === 'error');
    if (!settled || reportedRef.current) return;

    reportedRef.current = true;
    const done = items.filter((item) => item.status === 'done').length;
    const failed = items.filter((item) => item.status === 'error').length;

    if (done && !failed) {
      toast.success(`${done} ${done === 1 ? 'file' : 'files'} uploaded`, 'Your files are ready in the library.');
    } else if (done && failed) {
      toast.error(
        `${done} uploaded, ${failed} failed`,
        'Review the failed uploads below and retry them.'
      );
    } else if (failed) {
      toast.error('Upload failed', items.find((item) => item.error)?.error?.message || 'Please try again.');
    }
  }, [items, open, toast]);

  const reset = useCallback(() => {
    setItems([]);
    setDragging(false);
  }, []);

  const handleClose = useCallback(() => {
    if (busy) return;
    reset();
    onClose();
  }, [busy, onClose, reset]);

  const retry = (id) => {
    updateItem(id, { status: 'queued', progress: 0, error: null });
    setBusy(false);
    runningRef.current = false;
    setTimeout(() => processQueue(), 0);
  };

  const pending = items.filter((item) => item.status === 'queued' || item.status === 'uploading').length;
  const done = items.filter((item) => item.status === 'done').length;
  const failed = items.filter((item) => item.status === 'error').length;
  const totalBytes = items.reduce((sum, item) => sum + (item.file.size || 0), 0);
  const overall = items.length
    ? Math.round(items.reduce((sum, item) => sum + (item.status === 'done' ? 100 : item.progress), 0) / items.length)
    : 0;

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Upload files"
      description={
        contextLabel
          ? `Files are added to ${contextLabel}. Images, video, audio and archives use their own endpoint.`
          : 'Images, video, audio and archives are routed to their own upload endpoints.'
      }
      width="max-w-xl"
      footer={
        items.length ? (
          <>
            <Button
              variant="secondary"
              onClick={() => inputRef.current?.click()}
              disabled={busy}
            >
              <PlusIcon className="h-4 w-4" aria-hidden="true" />
              Add more
            </Button>
            <Button variant="primary" onClick={handleClose} disabled={busy} loading={busy}>
              {busy ? 'Uploading' : 'Done'}
            </Button>
          </>
        ) : (
          <Button variant="secondary" onClick={handleClose}>
            Cancel
          </Button>
        )
      }
    >
      <input
        ref={inputRef}
        type="file"
        multiple
        className="sr-only"
        onChange={(event) => {
          addFiles(event.target.files);
          event.target.value = '';
        }}
      />

      <div
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragEnter={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={(event) => {
          if (event.currentTarget.contains(event.relatedTarget)) return;
          setDragging(false);
        }}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          if (busy) return;
          addFiles(event.dataTransfer.files);
        }}
        className={cn(
          'rounded-xl border border-dashed px-4 py-6 text-center transition-colors',
          dragging ? 'border-accent bg-accent-soft' : 'border-line-strong bg-surface-muted'
        )}
      >
        <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-line bg-surface text-accent shadow-card">
          <CloudArrowUpIcon className="h-5 w-5" aria-hidden="true" />
        </span>
        <p className="mt-3 text-[13.5px] font-medium text-fg">
          {dragging ? 'Drop files to upload' : 'Drag files here'}
        </p>
        <p className="mt-1 text-[12.5px] text-muted">
          or{' '}
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={busy}
            className="font-medium text-accent underline decoration-accent/30 underline-offset-2 transition-colors hover:decoration-accent disabled:opacity-50"
          >
            browse your device
          </button>
        </p>
        <p className="mt-2 text-[11.5px] text-subtle">Any file type. The server decides the final size limit.</p>
      </div>

      {items.length ? (
        <div className="mt-4">
          <div className="flex items-center justify-between text-[11.5px] text-subtle">
            <span>
              {items.length} {items.length === 1 ? 'file' : 'files'} / {formatBytes(totalBytes)}
            </span>
            <span className="tabular-nums">
              {done} done{failed ? ` / ${failed} failed` : ''}
              {pending ? ` / ${pending} pending` : ''}
            </span>
          </div>

          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-sunken">
            <div
              className={cn(
                'h-full rounded-full transition-all duration-300',
                failed ? 'bg-danger' : 'bg-accent'
              )}
              style={{ width: `${Math.max(overall, items.length ? 3 : 0)}%` }}
            />
          </div>

          <ul className="mt-3 max-h-64 space-y-2 overflow-y-auto pr-1">
            {items.map((item) => {
              const meta = metaFor(item.file.type ? item.file.type.split('/')[0] : 'other');
              const Icon = meta.icon;
              return (
                <li
                  key={item.id}
                  className="rounded-lg border border-line bg-surface p-2.5"
                >
                  <div className="flex items-center gap-2.5">
                    <span className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-lg', meta.tile)}>
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[12.5px] font-medium text-fg" title={item.file.name}>
                        {item.file.name}
                      </p>
                      <p className="mt-0.5 truncate text-[11px] text-subtle">
                        {formatBytes(item.file.size)}
                        {item.status === 'uploading' ? ` / ${item.progress}%` : ''}
                        {item.status === 'done' ? ' / uploaded' : ''}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      {item.status === 'done' ? (
                        <CheckCircleIcon className="h-4 w-4 text-success" aria-label="Uploaded" />
                      ) : null}
                      {item.status === 'error' ? (
                        <>
                          <ExclamationCircleIcon className="h-4 w-4 text-danger" aria-label="Failed" />
                          <button
                            type="button"
                            onClick={() => retry(item.id)}
                            className="rounded-md px-1.5 py-0.5 text-[11.5px] font-medium text-accent transition-colors hover:bg-accent-soft"
                          >
                            Retry
                          </button>
                        </>
                      ) : null}
                      {item.status !== 'uploading' ? (
                        <button
                          type="button"
                          onClick={() => setItems((previous) => previous.filter((entry) => entry.id !== item.id))}
                          aria-label={`Remove ${item.file.name} from queue`}
                          className="inline-flex h-6 w-6 items-center justify-center rounded-md text-subtle transition-colors hover:bg-sunken hover:text-fg"
                        >
                          <XMarkIcon className="h-3.5 w-3.5" />
                        </button>
                      ) : null}
                    </div>
                  </div>

                  {item.status === 'uploading' ? (
                    <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-sunken">
                      <div
                        className="h-full rounded-full bg-accent transition-all duration-200"
                        style={{ width: `${Math.max(item.progress, 4)}%` }}
                      />
                    </div>
                  ) : null}

                  {item.status === 'error' ? (
                    <p className="mt-1.5 text-[11.5px] leading-4 text-danger">
                      {item.error?.message || 'This file could not be uploaded.'}
                    </p>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
    </Modal>
  );
}
