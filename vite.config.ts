import { defineConfig } from 'vite';

// base './' để deploy thẳng lên GitHub Pages / bất kỳ thư mục con nào
export default defineConfig({
  base: './',
  server: { host: true, port: 5180 },
  build: { target: 'es2022', chunkSizeWarningLimit: 900 },
});
