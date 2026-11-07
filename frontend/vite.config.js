import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// The CloudVault API listens on localhost:5000 and mounts its routes under /api.
// Proxying keeps the browser on one origin, so no CORS setup is needed and the
// same relative "/api" base works in dev and preview.
const API_TARGET = process.env.API_PROXY_TARGET || 'http://localhost:5000';

const proxy = {
  '/api': {
    target: API_TARGET,
    changeOrigin: true,
    secure: false,
  },
};

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { port: 5173, proxy },
  preview: { port: 4173, proxy },
});
