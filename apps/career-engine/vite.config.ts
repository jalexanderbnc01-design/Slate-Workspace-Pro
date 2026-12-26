import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {defineConfig} from 'vite';

const configDir = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig(() => {
  return {
    // Slate hosts this app under /apps/career-engine/ as an embedded Slate
    // window. Relative base keeps built asset URLs resolvable from any
    // mount point (do not change back to a root-absolute base).
    base: './',
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(configDir, 'dist');
          const srcAssets = path.resolve(configDir, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(configDir, '.'),
      },
      // Collected apps live outside this package directory. Reuse the existing
      // Career Engine copies instead of installing duplicate runtime packages.
      dedupe: ['react', 'react-dom', 'motion', 'lucide-react'],
    },
    optimizeDeps: {
      // Only scan the app's own entry HTML files; prebuilt static iframe bundles
      // under public/frames/ (such as slate-os) are served as-is and contain
      // optional try/catch requires (e.g. @emotion/is-prop-valid).
      entries: ['index.html', 'index.editable.html'],
    },
    server: {
      host: '0.0.0.0',
      port: 3000,
      allowedHosts: true as const,
      // Keep HMR independent from the original Slate/AI Studio development server.
      hmr: process.env.DISABLE_HMR === 'true' ? false : { port: 24679 },
      ws: process.env.DISABLE_HMR === 'true' ? false as const : undefined,
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
