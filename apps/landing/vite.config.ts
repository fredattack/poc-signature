import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@signature/ui': path.resolve(__dirname, '../../packages/ui/src'),
      // Exclude React Native for web
      'react-native': path.resolve(__dirname, './src/polyfills/react-native-web.ts'),
    },
  },
  optimizeDeps: {
    exclude: ['react-native'],
  },
  server: {
    port: 4481,
    open: true,
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
  },
});
