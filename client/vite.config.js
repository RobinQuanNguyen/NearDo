import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [tailwindcss()],
  server: {
    proxy: {
      '/notes': 'http://localhost:3000',
      '/api/auth': 'http://localhost:3000',
    },
  },
});
