import { ApiError, categoryOf } from './api';

const now = Date.now();
const day = 24 * 60 * 60 * 1000;

let files = [
  {
    id: 'demo-01',
    name: 'Brand guidelines 2026.pdf',
    mime: 'application/pdf',
    category: 'document',
    size: 4_812_000,
    createdAt: new Date(now - day * 2).toISOString(),
    updatedAt: new Date(now - day * 2).toISOString(),
    favourite: true,
    trashed: false,
  },
  {
    id: 'demo-02',
    name: 'Product page hero.png',
    mime: 'image/png',
    category: 'image',
    size: 2_140_000,
    createdAt: new Date(now - day * 4).toISOString(),
    updatedAt: new Date(now - day * 3).toISOString(),
    favourite: false,
    trashed: false,
  },
  {
    id: 'demo-03',
    name: 'Quarterly review deck.key',
    mime: 'application/vnd.apple.keynote',
    category: 'document',
    size: 18_650_000,
    createdAt: new Date(now - day * 6).toISOString(),
    updatedAt: new Date(now - day * 5).toISOString(),
    favourite: true,
    trashed: false,
  },
  {
    id: 'demo-04',
    name: 'Onboarding walkthrough.mp4',
    mime: 'video/mp4',
    category: 'video',
    size: 264_400_000,
    createdAt: new Date(now - day * 9).toISOString(),
    updatedAt: new Date(now - day * 9).toISOString(),
    favourite: false,
    trashed: false,
  },
  {
    id: 'demo-05',
    name: 'Interview raw audio.wav',
    mime: 'audio/wav',
    category: 'audio',
    size: 52_300_000,
    createdAt: new Date(now - day * 12).toISOString(),
    updatedAt: new Date(now - day * 12).toISOString(),
    favourite: false,
    trashed: true,
  },
  {
    id: 'demo-06',
    name: 'Site archive backup.zip',
    mime: 'application/zip',
    category: 'archive',
    size: 341_000_000,
    createdAt: new Date(now - day * 18).toISOString(),
    updatedAt: new Date(now - day * 18).toISOString(),
    favourite: false,
    trashed: false,
  },
  {
    id: 'demo-07',
    name: 'Pricing model v4.xlsx',
    mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    category: 'document',
    size: 986_000,
    createdAt: new Date(now - day * 22).toISOString(),
    updatedAt: new Date(now - day * 20).toISOString(),
    favourite: false,
    trashed: false,
  },
  {
    id: 'demo-08',
    name: 'Team offsite photos.zip',
    mime: 'application/zip',
    category: 'archive',
    size: 720_400_000,
    createdAt: new Date(now - day * 27).toISOString(),
    updatedAt: new Date(now - day * 27).toISOString(),
    favourite: false,
    trashed: true,
  },
];

const wait = (ms = 220) => new Promise((resolve) => setTimeout(resolve, ms));
const clone = (value) => JSON.parse(JSON.stringify(value));
const find = (id) => files.find((file) => file.id === id);

export function demoSeed() {
  return {
    items: clone(files.filter((file) => !file.trashed)),
    trash: clone(files.filter((file) => file.trashed)),
    favouriteIds: files.filter((file) => file.favourite && !file.trashed).map((file) => file.id),
  };
}

function requireFile(id) {
  const file = find(id);
  if (!file) throw new ApiError('That item could not be found. It may have been removed already.', 404);
  return file;
}

export const demoApi = {
  async listFiles() {
    await wait(320);
    return clone(files.filter((file) => !file.trashed));
  },

  async listTrash() {
    await wait(220);
    return clone(files.filter((file) => file.trashed));
  },

  async listFavourites() {
    await wait(200);
    return clone(files.filter((file) => file.favourite && !file.trashed));
  },

  async getFile(id) {
    await wait(180);
    return clone(requireFile(id));
  },

  async rename(id, name) {
    await wait(240);
    const file = requireFile(id);
    file.name = name;
    file.updatedAt = new Date().toISOString();
    return clone(file);
  },

  async trash(id) {
    await wait(240);
    requireFile(id).trashed = true;
  },

  async deleteForever(id) {
    await wait(240);
    requireFile(id);
    files = files.filter((file) => file.id !== id);
  },

  async restore(id) {
    await wait(240);
    const file = requireFile(id);
    file.trashed = false;
    return clone(file);
  },

  async addFavourite(id) {
    await wait(180);
    requireFile(id).favourite = true;
  },

  async removeFavourite(id) {
    await wait(180);
    requireFile(id).favourite = false;
  },

  async upload(file, { onProgress } = {}) {
    const steps = [12, 34, 58, 77, 91, 100];
    for (const step of steps) {
      await wait(150);
      onProgress?.(step);
    }
    const created = {
      id: `demo-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: file.name,
      mime: file.type || '',
      category: categoryOf(file.type || file.name),
      size: file.size || 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      favourite: false,
      trashed: false,
    };
    files = [created, ...files];
    return clone(created);
  },

  async download() {
    await wait(420);
    throw new ApiError(
      'Demo mode does not store file contents, so there is nothing to download. Connect your API to download real files.',
      0
    );
  },
};
