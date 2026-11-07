import React from 'react';
import { ExclamationTriangleIcon } from '@heroicons/react/24/solid';
import { Button, Modal, cn } from './ui';

export default function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  tone = 'danger',
  loading = false,
  onConfirm,
  onClose,
}) {
  return (
    <Modal
      open={open}
      onClose={() => {
        if (!loading) onClose();
      }}
      title={title}
      width="max-w-md"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button
            variant={tone === 'danger' ? 'danger' : 'primary'}
            onClick={onConfirm}
            loading={loading}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="flex gap-3">
        <span
          className={cn(
            'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg',
            tone === 'danger' ? 'bg-danger-soft text-danger' : 'bg-accent-soft text-accent'
          )}
        >
          <ExclamationTriangleIcon className="h-[18px] w-[18px]" aria-hidden="true" />
        </span>
        <p className="pt-0.5 text-[13px] leading-5 text-muted">{description}</p>
      </div>
    </Modal>
  );
}
