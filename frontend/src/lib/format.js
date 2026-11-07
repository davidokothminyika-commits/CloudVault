const BYTE_UNITS = ['B', 'KB', 'MB', 'GB', 'TB'];

export function formatBytes(bytes) {
  const value = Number(bytes);
  if (!Number.isFinite(value) || value <= 0) return '0 B';
  const index = Math.min(
    Math.floor(Math.log(value) / Math.log(1024)),
    BYTE_UNITS.length - 1
  );
  const scaled = value / 1024 ** index;
  const decimals = index === 0 || scaled >= 100 ? 0 : 1;
  return `${scaled.toFixed(decimals)} ${BYTE_UNITS[index]}`;
}

export function formatCount(count, singular, plural = `${singular}s`) {
  const value = Number(count) || 0;
  return `${value.toLocaleString()} ${value === 1 ? singular : plural}`;
}

export function formatDate(input) {
  if (!input) return 'Unknown';
  const date = new Date(input);
  if (Number.isNaN(date.getTime())) return 'Unknown';
  return date.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatRelative(input) {
  if (!input) return 'Unknown';
  const date = new Date(input);
  if (Number.isNaN(date.getTime())) return 'Unknown';

  const seconds = Math.round((date.getTime() - Date.now()) / 1000);
  const absolute = Math.abs(seconds);
  const formatter = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' });

  const steps = [
    { limit: 60, unit: 'second' },
    { limit: 3600, unit: 'minute', factor: 60 },
    { limit: 86400, unit: 'hour', factor: 3600 },
    { limit: 604800, unit: 'day', factor: 86400 },
    { limit: 2629800, unit: 'week', factor: 604800 },
    { limit: 31557600, unit: 'month', factor: 2629800 },
    { limit: Infinity, unit: 'year', factor: 31557600 },
  ];

  for (const step of steps) {
    if (absolute < step.limit) {
      const divisor = step.factor || 1;
      return formatter.format(Math.round(seconds / divisor), step.unit);
    }
  }
  return formatDate(input);
}

export function extensionOf(name = '') {
  const clean = String(name).trim();
  const dot = clean.lastIndexOf('.');
  if (dot <= 0 || dot === clean.length - 1) return '';
  return clean.slice(dot + 1).toUpperCase();
}

export function stripExtension(name = '') {
  const clean = String(name).trim();
  const dot = clean.lastIndexOf('.');
  return dot > 0 ? clean.slice(0, dot) : clean;
}

export function fileTypeLabel(file) {
  if (!file) return 'File';
  const map = {
    image: 'Image',
    video: 'Video',
    audio: 'Audio',
    archive: 'Archive',
    document: 'Document',
    other: 'File',
  };
  const base = map[file.category] || 'File';
  const ext = extensionOf(file.name);
  if (!ext) return base;
  return `${ext} ${base.toLowerCase()}`;
}

export function initialsOf(value = '') {
  const parts = String(value)
    .replace(/[^a-zA-Z0-9@._\s-]/g, ' ')
    .split(/[\s._@-]+/)
    .filter(Boolean);
  if (!parts.length) return 'CV';
  return parts
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}
