import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@b-shop/shared-ui': path.resolve(__dirname, '../shared-ui/src/index.ts'),
      '@b-shop/shared-styles': path.resolve(__dirname, '../shared-styles/main.scss'),
      '@b-shop/types': path.resolve(__dirname, '../types/src/index.ts'),
      '@b-shop/utils': path.resolve(__dirname, '../utils/src/index.ts'),
    },
  },
  css: {
    preprocessorOptions: {
      scss: {
        additionalData: '',
      },
    },
  },
  server: {
    port: 2002,
    proxy: {
      '/api': {
        target: 'http://localhost:2001',
        changeOrigin: true,
      },
    },
  },
});
