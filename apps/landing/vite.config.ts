import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { legalModules, readLegal } from './legal';
import { languagePages } from './pages';

// The name shown on the page, see pages.ts and src/brand.ts
process.env.VITE_APP_NAME ??= 'signIdol';

// Search engines stay away until a build sets this to 'index, follow'
process.env.VITE_ROBOTS ??= 'noindex, nofollow';

// Where the page lives: search engines want full addresses
process.env.VITE_SITE_URL ??=
  'https://signature-landing-36tlp.ondigitalocean.app';

// Privacy policy and terms: off until VITE_LEGAL_DIR says where the texts are
const legal = readLegal({
  folder: process.env.VITE_LEGAL_DIR,
  date: process.env.VITE_LEGAL_DATE,
  emailService: process.env.VITE_EMAIL_SERVICE,
  adProvider: process.env.VITE_AD_PROVIDER,
  parts: process.env.VITE_LEGAL_PARTS,
  appName: process.env.VITE_APP_NAME,
  isPublic: !process.env.VITE_ROBOTS.includes('noindex'),
});

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    legalModules(legal),
    languagePages(process.env.VITE_APP_NAME, process.env.VITE_SITE_URL, legal),
  ],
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
