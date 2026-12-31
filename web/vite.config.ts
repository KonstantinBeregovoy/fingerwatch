import { join } from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      input: [
        join(import.meta.dirname, 'index.html'),
        join(import.meta.dirname, 'browsers/index.html'),
        // Chrome Web Store asks for a public address of this policy.
        join(import.meta.dirname, 'fingerwatch/privacy/index.html'),
      ],
    },
  },
  // The local API allows only this address: see `dev` in worker/package.json.
  server: { port: 5183, strictPort: true },
});
