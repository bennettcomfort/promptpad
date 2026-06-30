import { defineConfig } from 'vite';

export default defineConfig({
  root: './src/renderer',
  build: {
    sourcemap: true,
    minify: false,
    rollupOptions: {
      input: './index.html',
    },
  },
});
