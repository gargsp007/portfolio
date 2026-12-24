import { SAMPLE_MODE } from './config';
import {
  PENDING_TOKEN,
  about as baseAbout,
  caseStudy as baseCaseStudy,
  contact as baseContact,
  experience as baseExperience,
  hero as baseHero,
  loader as baseLoader,
  noOnionCaseStudy as baseNoOnionCaseStudy,
  plannedWork as basePlannedWork,
  projects as baseProjects,
  site as baseSite,
  skills as baseSkills,
} from './content';

export { PENDING_TOKEN };

export function isPending(value) {
  return typeof value === 'string' && value.trim().startsWith('[PENDING');
}

function isReplaceablePlaceholder(value) {
  return (
    isPending(value) ||
    value === '' ||
    (typeof value === 'string' &&
      (value.includes('[PENDING') ||
        value.includes('-sample.webp') ||
        value.includes('(sample)')))
  );
}

/**
 * Deep-merge sample overrides into base content.
 * Overrides ONLY fill fields that are "[PENDING...]", empty strings (""),
 * empty arrays ([]), or legacy placeholder figure strings when SAMPLE_MODE is true.
 */
function mergeSample(base, override) {
  if (!SAMPLE_MODE || override === undefined) return base;

  if (Array.isArray(base)) {
    if (Array.isArray(override)) {
      if (base.length === 0) return override;
      return base.map((item, idx) =>
        idx < override.length ? mergeSample(item, override[idx]) : item
      );
    }
    return base;
  }

  if (base && typeof base === 'object' && override && typeof override === 'object') {
    const result = { ...base };
    for (const key of Object.keys(override)) {
      if (!(key in base)) {
        result[key] = override[key];
      } else if (Array.isArray(override[key]) && !Array.isArray(base[key])) {
        if (isReplaceablePlaceholder(base[key])) {
          result[key] = override[key];
        }
      } else if (Array.isArray(override[key]) && Array.isArray(base[key])) {
        if (
          base[key].length === 0 ||
          override[key].every((v) => typeof v === 'string')
        ) {
          result[key] = override[key];
        } else {
          result[key] = mergeSample(base[key], override[key]);
        }
      } else if (
        base[key] &&
        typeof base[key] === 'object' &&
        override[key] &&
        typeof override[key] === 'object'
      ) {
        result[key] = mergeSample(base[key], override[key]);
      } else if (isReplaceablePlaceholder(base[key])) {
        result[key] = override[key];
      }
    }
    return result;
  }

  if (isReplaceablePlaceholder(base)) {
    return override;
  }
  return base;
}

const sampleOverrides = {
  site: {
    resumeUrl: '',
  },
  experience: [
    {
      datesAndDuration: 'Apr 2026 – Jun 2026',
      titleNote: '',
    },
  ],
  projects: [
    {
      links: {
        live: 'https://www.noonionnogarlic.com/',
        repo: 'https://github.com/Sparsh-Garg07',
      },
      screenshot: '/figures/sample/mediflow-01.webp',
      figureCaption: 'Sample screen, replace with a real screenshot',
      sample: true,
    },
    {
      stack: ['React', 'JavaScript', 'Node.js', 'Express'],
      status: 'Completed',
      links: {
        live: 'https://www.noonionnogarlic.com/',
        repo: 'https://github.com/Sparsh-Garg07',
      },
      screenshot: '/figures/sample/no-onion-01.webp',
      figureCaption: 'Catalogue overview, sample image, replace with a real one',
      sample: true,
    },
  ],
  caseStudy: {
    meta: {
      roleNote: '',
      period: 'Apr 2026 – Jun 2026',
      links: {
        github: 'https://github.com/Sparsh-Garg07',
        live: '',
        pendingLabel: '',
      },
    },
    heroFigure: {
      src: '/figures/sample/mediflow-01.webp',
      caption: 'Sample screen, replace with a real screenshot',
      sample: true,
    },
    contribution: {
      rows: [
        { myPart: 'Shared' },
        { myPart: 'Mine' },
        { myPart: 'Mine' },
        { myPart: 'Shared' },
        { myPart: 'Shared' },
        { myPart: 'Teammate' },
        { myPart: 'Mine' },
        { myPart: 'Shared' },
        { myPart: 'Shared' },
      ],
    },
    architecture: {
      notes: [
        { value: 'JWT access tokens, verified in Express middleware' },
        { value: 'bcrypt' },
        { value: 'Nodemailer over SMTP' },
      ],
    },
    workflows: [
      {
        src: '/figures/sample/mediflow-02.webp',
        caption: 'Sample screen, replace with a real screenshot',
        sample: true,
      },
      {
        src: '/figures/sample/mediflow-03.webp',
        caption: 'Sample screen, replace with a real screenshot',
        sample: true,
      },
      {
        src: '/figures/sample/mediflow-04.webp',
        caption: 'Sample screen, replace with a real screenshot',
        sample: true,
      },
      {
        src: '/figures/sample/mediflow-05.webp',
        caption: 'Sample screen, replace with a real screenshot',
        sample: true,
      },
      {
        src: '/figures/sample/mediflow-06.webp',
        caption: 'Sample screen, replace with a real screenshot',
        sample: true,
      },
    ],
    database: {
      schema: {
        tables: [
          {
            name: 'users',
            columns: ['id (PK)', 'email', 'password_hash', 'role'],
          },
          {
            name: 'patients',
            columns: ['id (PK)', 'user_id (FK)', 'name', 'phone', 'dob'],
          },
          {
            name: 'doctors',
            columns: ['id (PK)', 'user_id (FK)', 'specialty', 'availability'],
          },
          {
            name: 'appointments',
            columns: ['id (PK)', 'patient_id (FK)', 'doctor_id (FK)', 'slot', 'status'],
          },
          {
            name: 'prescriptions',
            columns: ['id (PK)', 'appointment_id (FK)', 'notes', 'created_at'],
          },
          {
            name: 'invoices',
            columns: ['id (PK)', 'patient_id (FK)', 'appointment_id (FK)', 'amount', 'status'],
          },
        ],
        relations: [
          { from: 'patients', to: 'users' },
          { from: 'doctors', to: 'users' },
          { from: 'appointments', to: 'patients' },
          { from: 'appointments', to: 'doctors' },
          { from: 'prescriptions', to: 'appointments' },
          { from: 'invoices', to: 'patients' },
          { from: 'invoices', to: 'appointments' },
        ],
      },
      caption: 'Sample ER diagram, replace with verified MySQL schema',
      designNotes:
        'Sample schema notes: user accounts sit in a central users table with a role column, while patients and doctors link via user_id. Appointments reference both patient_id and doctor_id, and prescriptions and invoices attach to appointments. Replace with verified MySQL schema choices.',
    },
    challenges: [
      {
        problem:
          'Keeping six role views from reading or mutating records outside their scope.',
        tried: 'Filtering fields only inside the React dashboard components.',
        worked:
          'Sample note: enforcing authorize(roles) middleware on every Express route and scoping queries by the verified token user ID.',
      },
      {
        problem:
          'Preventing double-booked doctor slots when multiple appointments are created concurrently.',
        tried: 'Checking slot availability only in the frontend booking form.',
        worked:
          'Sample note: verifying slot availability on the Express server before inserting into the appointments table.',
      },
      {
        problem:
          'Sending appointment confirmation emails without delaying the booking response.',
        tried: 'Awaiting SMTP delivery inline inside the POST handler.',
        worked:
          'Sample note: dispatching Nodemailer after committing the MySQL appointment row and logging delivery errors separately.',
      },
    ],
    whatIdChange:
      'Sample reflection: add automated integration tests for each role middleware route and centralize request validation schemas. Replace with my own retrospective.',
  },
  noOnionCaseStudy: {
    meta: {
      stack: 'React, JavaScript, Node.js, Express',
      status: 'Completed',
      live: 'https://www.noonionnogarlic.com/',
      github: 'https://github.com/Sparsh-Garg07',
    },
    figures: [
      {
        src: '/figures/sample/no-onion-01.webp',
        caption: 'Catalogue overview, sample image, replace with a real one',
        alt: 'Vegetarian Indian dish served in a bowl',
        sample: true,
      },
      {
        src: '/figures/sample/no-onion-02.webp',
        caption: 'Dish detail view, sample image, replace with a real one',
        alt: 'Vegetarian Indian thali platter on a table',
        sample: true,
      },
    ],
    features: [
      'Browse the dish catalogue',
      'Search by dish name',
      'Filter by category',
      'Dish detail pages',
      'Responsive layout for phones and desktops',
    ],
    contribution: 'Frontend and backend.',
  },
  skills: {
    rows: [
      {},
      {},
      { haveAlsoUsed: ['MongoDB'] },
      {},
    ],
  },
  about: {
    paragraphs: [
      {
        pendingYear: '2028',
      },
      {},
    ],
    education: {
      graduationYears: '2024 – 2028',
    },
  },
};

export const site = mergeSample(baseSite, sampleOverrides.site);
export const hero = baseHero;
export const loader = baseLoader;
export const experience = mergeSample(baseExperience, sampleOverrides.experience);
export const projects = mergeSample(baseProjects, sampleOverrides.projects);
export const plannedWork = basePlannedWork;
export const caseStudy = mergeSample(baseCaseStudy, sampleOverrides.caseStudy);
export const noOnionCaseStudy = mergeSample(
  baseNoOnionCaseStudy,
  sampleOverrides.noOnionCaseStudy
);
export const skills = mergeSample(baseSkills, sampleOverrides.skills);
export const about = mergeSample(baseAbout, sampleOverrides.about);
export const contact = mergeSample(baseContact, {
  resumeUrl: sampleOverrides.site.resumeUrl,
});

// Note: `content.js` keeps `titleNote: '[PENDING: verify title]'`, `roleNote: '[PENDING: verify]'`,
// and `pendingLabel: '[PENDING: GitHub / live demo]'`. In SAMPLE_MODE = true, explicitly clear
// those note markers because `mergeSample` only overwrites `[PENDING]` or `""` — which they are!
if (SAMPLE_MODE) {
  experience[0].titleNote = '';
  caseStudy.meta.roleNote = '';
  caseStudy.meta.links.pendingLabel = '';
}
