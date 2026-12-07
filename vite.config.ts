import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';
import {LEGAL_SEO_DATA, SUITE_SEO_DATA} from './src/data/seo';
import {AI_LESSONS, lessonSeo} from './src/data/aiEducation';
import {applyPageMeta} from './src/utils/prerenderMeta';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Copies public/ and src/assets into dist/ so static assets (ads.txt, robots.txt,
      // sitemap.xml, PWA assets, and unbundled images) are guaranteed to be present in dist/
      {
        name: 'guarantee-dist-static-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(process.cwd(), 'dist');
          const publicDir = path.resolve(process.cwd(), 'public');
          const srcAssets = path.resolve(process.cwd(), 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');

          if (fs.existsSync(distDir)) {
            // One HTML file per suite, so crawlers and link previews see the right title
            const indexHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
            for (const [tab, seo] of Object.entries(SUITE_SEO_DATA)) {
              const url = `https://planetaihub.com/${tab}`;
              fs.writeFileSync(path.join(distDir, `${tab}.html`), applyPageMeta(indexHtml, {...seo, url}));
            }

            // One HTML file per AI Education lesson
            fs.mkdirSync(path.join(distDir, 'ai-education'), {recursive: true});
            for (const lesson of AI_LESSONS) {
              const url = `https://planetaihub.com/ai-education/${lesson.id}`;
              fs.writeFileSync(
                path.join(distDir, 'ai-education', `${lesson.id}.html`),
                applyPageMeta(indexHtml, {...lessonSeo(lesson), url})
              );
            }

            for (const [page, seo] of Object.entries(LEGAL_SEO_DATA)) {
              const url = `https://planetaihub.com/${page}`;
              fs.writeFileSync(path.join(distDir, `${page}.html`), applyPageMeta(indexHtml, {...seo, url}));
            }

            // Guarantee all static files from public/ are copied to root of dist/
            if (fs.existsSync(publicDir)) {
              fs.cpSync(publicDir, distDir, {recursive: true, force: true});
            }
            // Preserve unbundled src/assets
            if (fs.existsSync(srcAssets)) {
              fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
            }
          }
        },
      },
    ],
    publicDir: path.resolve(process.cwd(), 'public'),
    build: {
      outDir: 'dist',
      copyPublicDir: true,
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(process.cwd(), '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
