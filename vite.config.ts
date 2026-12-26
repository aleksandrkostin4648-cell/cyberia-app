import { defineConfig } from 'vite';

export default defineConfig({
  root: '.',
  publicDir: 'public',
  build: {
    outDir: 'dist',
    sourcemap: true,
    rollupOptions: {
      input: {
        main: './index.html',
      },
    },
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
  resolve: {
    alias: {
      '@': '/src',
    },
  },
});
