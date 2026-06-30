import { defineConfig } from 'vite';

export default defineConfig({
  root: './src/renderer',
  server: {
    open: false,
  },
  build: {
    sourcemap: true,
    minify: false,
    rollupOptions: {
      input: './index.html',
    },
  },
});
