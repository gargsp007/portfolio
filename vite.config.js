import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { ENABLE_LOADER, SAMPLE_MODE } from './src/data/config.js';

const buildDate = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  year: 'numeric',
}).format(new Date());

const resumePdfPath = path.resolve(process.cwd(), 'public', 'Sparsh-Garg-Resume.pdf');
let resumeSize = '';
let resumeUpdated = '';
if (fs.existsSync(resumePdfPath)) {
  const stat = fs.statSync(resumePdfPath);
  resumeSize = `${Math.max(1, Math.round(stat.size / 1024))} KB`;
  resumeUpdated = new Intl.DateTimeFormat('en-US', {
    month: 'long',
    year: 'numeric',
  }).format(stat.mtime);
}

const hasAbout2 = fs.existsSync(
  path.resolve(process.cwd(), 'public', 'about-2.jpg')
);

const sampleModeHtmlPlugin = {
  name: 'sample-mode-seo-guard',
  transformIndexHtml(html, ctx) {
    let out = html
      .replace('window.__VITE_DEV__ = false;', `window.__VITE_DEV__ = ${Boolean(ctx?.server)};`)
      .replace('window.__ENABLE_LOADER__ = true;', `window.__ENABLE_LOADER__ = ${Boolean(ENABLE_LOADER)};`);

    if (ctx?.server) {
      const preloads = [
        '    <link rel="preload" as="font" type="font/woff2" crossorigin href="/node_modules/@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-wght-normal.woff2" />',
        '    <link rel="preload" as="font" type="font/woff2" crossorigin href="/node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2" />',
      ].join('\n');
      out = out.replace('</head>', `${preloads}\n  </head>`);
    } else if (ctx?.bundle) {
      const fontAssets = Object.keys(ctx.bundle).filter(
        (file) =>
          file.endsWith('.woff2') &&
          (file.includes('bricolage-grotesque-latin-wght-normal') ||
            file.includes('geist-latin-wght-normal'))
      );
      if (fontAssets.length > 0) {
        const preloads = fontAssets
          .map(
            (file) =>
              `    <link rel="preload" as="font" type="font/woff2" crossorigin href="/${file}" />`
          )
          .join('\n');
        out = out.replace('</head>', `${preloads}\n  </head>`);
      }
    }

    if (!SAMPLE_MODE) return out;
    return out.replace(
      '</head>',
      '    <meta name="robots" content="noindex, nofollow" />\n  </head>'
    );
  },
  closeBundle() {
    if (!SAMPLE_MODE) return;
    const distSitemap = path.resolve(process.cwd(), 'dist', 'sitemap.xml');
    if (fs.existsSync(distSitemap)) {
      fs.unlinkSync(distSitemap);
    }
  },
};

export default defineConfig({
  server: {
    allowedHosts: ['.trycloudflare.com'],
  },
  plugins: [react(), tailwindcss(), sampleModeHtmlPlugin],
  define: {
    __BUILD_DATE__: JSON.stringify(buildDate),
    __RESUME_SIZE__: JSON.stringify(resumeSize),
    __RESUME_UPDATED__: JSON.stringify(resumeUpdated),
    __HAS_ABOUT_2__: JSON.stringify(hasAbout2),
  },
});
