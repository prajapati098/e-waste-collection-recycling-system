import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// In development, /api requests are sent to the Express server on port 5000.
// In production the Express server serves the built files itself.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:5000',
    },
  },
});
