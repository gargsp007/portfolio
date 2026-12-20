import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { SAMPLE_MODE } from './src/data/config.js';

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
  transformIndexHtml(html) {
    if (!SAMPLE_MODE) return html;
    return html.replace(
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
