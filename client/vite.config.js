import { defineConfig, loadEnv } from 'vite';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, import.meta.dirname, 'VITE_');
  if (command === 'build' && (!env.VITE_GEOAPIFY_API_KEY?.trim() || /^(your_|replace|placeholder)/i.test(env.VITE_GEOAPIFY_API_KEY))) {
    throw new Error('Set VITE_GEOAPIFY_API_KEY in ignored client/.env.production.local or the process environment before building.');
  }
  return {
  plugins: [tailwindcss()],
  server: {
    proxy: {
      '/notes': 'http://localhost:3000',
      '/api/auth': 'http://localhost:3000',
    },
  },
  };
});
