import {
  ArchiveBoxIcon,
  DocumentIcon,
  MusicalNoteIcon,
  PhotoIcon,
  VideoCameraIcon,
} from '@heroicons/react/24/solid';

export const CATEGORY_META = {
  image: {
    icon: PhotoIcon,
    label: 'Image',
    tile: 'bg-sky-50 text-sky-600 dark:bg-sky-400/10 dark:text-sky-300',
  },
  video: {
    icon: VideoCameraIcon,
    label: 'Video',
    tile: 'bg-violet-50 text-violet-600 dark:bg-violet-400/10 dark:text-violet-300',
  },
  audio: {
    icon: MusicalNoteIcon,
    label: 'Audio',
    tile: 'bg-amber-50 text-amber-600 dark:bg-amber-400/10 dark:text-amber-300',
  },
  archive: {
    icon: ArchiveBoxIcon,
    label: 'Archive',
    tile: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-400/10 dark:text-emerald-300',
  },
  document: {
    icon: DocumentIcon,
    label: 'Document',
    tile: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-400/10 dark:text-indigo-300',
  },
  other: {
    icon: DocumentIcon,
    label: 'File',
    tile: 'bg-slate-100 text-slate-600 dark:bg-slate-400/10 dark:text-slate-300',
  },
};

export function metaFor(category) {
  return CATEGORY_META[category] || CATEGORY_META.other;
}
