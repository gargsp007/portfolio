import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

const configPath = path.join(root, 'src', 'data', 'config.js');
const sampleDir = path.join(root, 'public', 'figures', 'sample');

const configSource = fs.readFileSync(configPath, 'utf8');
const sampleModeMatch = configSource.match(/export\s+const\s+SAMPLE_MODE\s*=\s*(true|false)/);
const sampleMode = sampleModeMatch ? sampleModeMatch[1] === 'true' : false;

let sampleFiles = [];
if (fs.existsSync(sampleDir)) {
  sampleFiles = fs
    .readdirSync(sampleDir)
    .filter((name) => !name.startsWith('.'));
}

const sampleFields = [
  'experience[0].datesAndDuration ("Apr 2026 – Jun 2026")',
  'experience[0].titleNote (verify-title marker hidden)',
  'about.paragraphs[0].pendingYear ("2028")',
  'about.education.graduationYears ("2024 – 2028")',
  'skills.rows[2].haveAlsoUsed ("MongoDB" without pending marker)',
  'projects[0] (MediFlow repo link + mediflow-01.webp)',
  'projects[1] (No Onion No Garlic stack, status, repo link + no-onion-01.webp)',
  'caseStudy.meta (period, GitHub link, roleNote cleared)',
  'caseStudy.heroFigure (mediflow-01.webp)',
  'caseStudy.contribution.rows (Mine / Shared / Teammate)',
  'caseStudy.architecture.notes (JWT, bcrypt, Nodemailer over SMTP)',
  'caseStudy.workflows (mediflow-02.webp .. mediflow-06.webp)',
  'caseStudy.database (6-table ER schema + sample designNotes)',
  'caseStudy.challenges & whatIdChange',
  'permissions.js (verified: true in sample mode, 5-module sample RBAC matrix)',
  'noOnionCaseStudy (stack, status, github, 5 features, contribution, no-onion-01/02.webp)',
];

if (sampleMode || sampleFiles.length > 0) {
  if (process.env.ALLOW_SAMPLE === '1') {
    console.warn(
      '[check-samples] ALLOW_SAMPLE=1 set — building with sample data and sample images enabled.'
    );
    process.exit(0);
  }

  console.error('\n[check-samples] Production build blocked: sample content is still active.\n');
  if (sampleMode) {
    console.error('- SAMPLE_MODE is true in src/data/config.js.');
    console.error('  Sampled fields active:');
    for (const field of sampleFields) {
      console.error(`    • ${field}`);
    }
  }
  if (sampleFiles.length > 0) {
    console.error('\n- Files remain in public/figures/sample/:');
    for (const file of sampleFiles) {
      console.error(`    • public/figures/sample/${file}`);
    }
  }
  console.error(
    '\nTo ship real data: set SAMPLE_MODE = false in src/data/config.js and remove public/figures/sample/.'
  );
  console.error('To intentionally build a review preview with samples, run: ALLOW_SAMPLE=1 npm run build\n');
  process.exit(1);
}
