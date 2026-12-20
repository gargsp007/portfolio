import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const pdfPath = path.join(root, 'public', 'Sparsh-Garg-Resume.pdf');
const outPath = path.join(root, 'public', 'resume-preview.webp');

if (!fs.existsSync(pdfPath)) {
  // Skip silently if the PDF is missing
  process.exit(0);
}

try {
  const { createCanvas } = await import('@napi-rs/canvas');
  const pdfjsLib = await import('pdfjs-dist/legacy/build/pdf.mjs');

  const data = new Uint8Array(fs.readFileSync(pdfPath));
  const loadingTask = pdfjsLib.getDocument({
    data,
    useWorkerFetch: false,
    isEvalSupported: false,
    verbosity: 0,
  });
  const pdfDoc = await loadingTask.promise;
  const page = await pdfDoc.getPage(1);

  const baseViewport = page.getViewport({ scale: 1 });
  const targetWidth = 1200;
  const scale = targetWidth / baseViewport.width;
  const viewport = page.getViewport({ scale });

  const width = Math.round(viewport.width);
  const height = Math.round(viewport.height);
  const canvas = createCanvas(width, height);
  const context = canvas.getContext('2d');

  // White paper background for PDF page render
  context.fillStyle = '#FFFFFF';
  context.fillRect(0, 0, width, height);

  await page.render({
    canvasContext: context,
    viewport,
  }).promise;

  const webpBuffer = await canvas.encode('webp', 82);
  fs.writeFileSync(outPath, webpBuffer);
  console.log(
    `[make-resume-preview] Generated public/resume-preview.webp (${width}x${height})`
  );
} catch (err) {
  console.warn(
    `[make-resume-preview] Could not generate preview image: ${err.message}`
  );
  // Do not fail the build; mobile view falls back to buttons only
  process.exit(0);
}
