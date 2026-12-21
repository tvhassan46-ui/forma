import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Only allow localhost and the current chat preview hostname (set per process).
const previewHost = process.env.FORMA_PREVIEW_HOST;
const allowedHosts = ['localhost', '127.0.0.1', ...(previewHost ? [previewHost] : [])];

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    host: '0.0.0.0',
    port: 3002,
    allowedHosts,
  },
  preview: {
    host: '0.0.0.0',
    port: 3002,
    allowedHosts,
  },
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 1400,
  },
});
