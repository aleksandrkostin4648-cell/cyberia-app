import { defineConfig } from 'vite';

export default defineConfig({
  root: '.',
  publicDir: 'public',
  build: {
    outDir: 'dist',
    sourcemap: true,
  },
  server: {
    port: 8081,
    host: true,
    strictPort: true,
  },
  preview: {
    port: 8081,
    host: true,
    strictPort: true,
  },
  // Ensure index.html is processed for module injection
  appType: 'spa',
});
