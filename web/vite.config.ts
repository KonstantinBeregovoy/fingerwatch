import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  // The local API allows only this address: see `dev` in worker/package.json.
  server: { port: 5183, strictPort: true },
});
