import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@signature/shared': path.resolve(__dirname, '../../packages/shared/src'),
      '@signature/ui/theme/web': path.resolve(
        __dirname,
        '../../packages/ui/src/theme/tokens.web.ts'
      ),
      '@signature/ui': path.resolve(__dirname, '../../packages/ui/src'),
    },
  },
  server: {
    port: 4480,
    open: true,
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
  },
});
