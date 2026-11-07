import React, { useEffect, useRef, useState } from 'react';
import { Button, Modal } from './ui';

export default function RenameDialog({ open, file, onClose, onRename }) {
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    if (!open || !file) return;
    setName(file.name || '');
    setError('');
    setSaving(false);
  }, [open, file]);

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => {
      const input = inputRef.current;
      if (!input) return;
      input.focus();
      const dot = (file?.name || '').lastIndexOf('.');
      const end = dot > 0 ? dot : input.value.length;
      input.setSelectionRange(0, end);
    }, 30);
    return () => clearTimeout(timer);
  }, [open, file]);

  if (!file) return null;

  const submit = async (event) => {
    event.preventDefault();
    const trimmed = name.trim();

    if (!trimmed) {
      setError('Enter a name before saving.');
      return;
    }
    if (trimmed.length > 255) {
      setError('Names must be 255 characters or fewer.');
      return;
    }
    if (trimmed === file.name) {
      onClose();
      return;
    }

    setSaving(true);
    setError('');
    try {
      await onRename(file.id, trimmed);
      onClose();
    } catch (renameError) {
      setError(renameError?.message || 'That name could not be saved. Try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={() => {
        if (!saving) onClose();
      }}
      title="Rename file"
      description="The extension is kept so the file still opens correctly."
      width="max-w-md"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button variant="primary" type="submit" form="rename-form" loading={saving}>
            Save name
          </Button>
        </>
      }
    >
      <form id="rename-form" onSubmit={submit} noValidate>
        <label htmlFor="rename-input" className="text-[12.5px] font-medium text-fg">
          File name
        </label>
        <input
          ref={inputRef}
          id="rename-input"
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            setError('');
          }}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? 'rename-error' : undefined}
          className="mt-1.5 h-10 w-full rounded-lg border border-line-strong bg-surface px-3 text-[13.5px] text-fg transition-colors placeholder:text-subtle focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
          placeholder="Untitled file"
          autoComplete="off"
          spellCheck={false}
        />

        {error ? (
          <p id="rename-error" className="mt-1.5 text-[12px] leading-4 text-danger">
            {error}
          </p>
        ) : (
          <p className="mt-1.5 text-[11.5px] leading-4 text-subtle">
            {name.trim().length}/255 characters
          </p>
        )}
      </form>
    </Modal>
  );
}
