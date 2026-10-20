import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    proxy: {
      '/notes': 'http://localhost:3000',
    },
  },
});
