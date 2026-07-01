import { defineConfig } from 'vite';
import path from 'node:path';

export default defineConfig({
  root: './src/renderer',
  server: {
    open: false,
  },
  build: {
    sourcemap: true,
    minify: false,
    rollupOptions: {
      input: path.resolve(__dirname, 'src/renderer/index.html'),
    },
  },
});
