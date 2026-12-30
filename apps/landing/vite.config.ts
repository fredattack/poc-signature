import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

// The name shown on the page, in index.html and in src/brand.ts
process.env.VITE_APP_NAME ??= 'SignatureApp';

// Search engines stay away until a build sets this to 'index, follow'
process.env.VITE_ROBOTS ??= 'noindex, nofollow';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      // Use web-compatible theme for landing app
      '@signature/ui/theme/web': path.resolve(
        __dirname,
        '../../packages/ui/src/theme/tokens.web.ts'
      ),
      '@signature/ui': path.resolve(__dirname, '../../packages/ui/src'),
      // Exclude React Native for web
      'react-native': path.resolve(
        __dirname,
        './src/polyfills/react-native-web.ts'
      ),
    },
  },
  optimizeDeps: {
    exclude: ['react-native'],
    esbuildOptions: {
      resolveExtensions: [
        '.web.ts',
        '.web.tsx',
        '.web.js',
        '.ts',
        '.tsx',
        '.js',
      ],
    },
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
