export const PENDING_TOKEN = '[PENDING]';

export function isPending(value) {
  return value === PENDING_TOKEN;
}

export const site = {
  name: 'Sparsh Garg',
  role: 'Full Stack Developer',
  location: 'Jodhpur, India',
  email: 'gargsparsh2006india@gmail.com',
  linkedin: 'https://www.linkedin.com/in/sparshgarg-tech/',
  github: 'https://github.com/Sparsh-Garg07',
  resumeUrl: '/Sparsh-Garg-Resume.pdf',
  availability: 'Open to internships, remote or on-site',
};

export const hero = {
  eyebrow: '00 / INDEX',
  headline: 'Sparsh Garg',
  heroShort:
    'I build full stack web applications with React, Node.js and MySQL.',
  sentence:
    'Full stack developer and CS student. During my internship I worked on a six-role hospital management system in a team of five.',
  availability: site.availability,
  heroImages: [
    {
      src: '/hero/hero-1.webp',
      alt: 'Portrait of Sparsh Garg',
      objectPosition: '50% 20%',
      mobileObjectPosition: '28% 18%',
      width: 900,
      height: 1124,
      caption: '',
    },
    {
      src: '/hero/hero-2.webp',
      alt: 'Second portrait of Sparsh Garg',
      objectPosition: '50% 20%',
      mobileObjectPosition: '50% 20%',
      width: 900,
      height: 1124,
      caption: '',
    },
  ],
};

export const experience = [
  {
    id: 'hospital-internship',
    organization: 'Developers Street',
    location: 'Agra, India',
    mode: 'On-site',
    datesAndDuration: '[PENDING: dates and duration]',
    title: 'Full Stack Development Intern',
    titleNote: '[PENDING: verify title]',
    teamSize: '5',
    projectTitle: 'MediFlow HMS',
    stack: 'React, Node.js, Express, MySQL',
    summary:
      'Worked in a team of five on MediFlow, a hospital management system, contributing to both the React frontend and the Node.js and Express backend, with MySQL as the database.',
    groups: [
      {
        name: 'Frontend',
        items: 'React interface, role-specific dashboards.',
      },
      {
        name: 'Backend',
        items:
          'Node.js and Express APIs, MySQL integration, role-based authentication and authorization, email notifications.',
      },
      {
        name: 'Product workflows',
        items:
          'Appointment scheduling and doctor availability, prescriptions and patient history, billing and invoices, follow-ups.',
      },
    ],
    caseStudyLinkText: 'Read the MediFlow case study',
    caseStudySlug: '/work/mediflow',
  },
];

export const projects = [
  {
    id: 'mediflow',
    index: '01',
    title: 'MediFlow HMS',
    slug: '/work/mediflow',
    lead: true,
    description:
      'A hospital management system with six user roles, built during my internship at Developers Street.',
    stack: ['React', 'Node.js', 'Express', 'MySQL'],
    status: 'Internship project, team of 5',
    links: {
      live: 'https://www.noonionnogarlic.com/',
      repo: '[PENDING]',
    },
    screenshot: '[PENDING]',
    figureCaption: 'MediFlow HMS interface',
  },
  {
    id: 'no-onion-no-garlic',
    index: '02',
    title: 'No Onion No Garlic',
    slug: '/work/no-onion-no-garlic',
    lead: false,
    description:
      'A website for discovering Jain food, with a browsable catalogue.',
    stack: '[PENDING]',
    status: '[PENDING]',
    links: {
      live: 'https://www.noonionnogarlic.com/',
      repo: '[PENDING]',
    },
    screenshot: '/figures/no-onion-sample.webp',
    figureCaption: 'Placeholder photo [PENDING: replace with a screenshot]',
  },
];

export const plannedWork = [
  'Full stack e-commerce app, React + Express + MySQL',
  'Cloud storage app',
];

export const caseStudy = {
  slug: 'mediflow',
  eyebrow: 'CASE 01 / FULL STACK / INTERNSHIP PROJECT',
  title: 'MediFlow HMS',
  sentence:
    'A hospital management system with six user roles. Built with a team of five at Developers Street, Agra.',
  meta: {
    role: 'Full Stack Development Intern',
    roleNote: '[PENDING: verify]',
    stack: 'React, JavaScript, Node.js, Express, MySQL',
    team: '5',
    period: '[PENDING]',
    links: {
      github: '',
      live: '',
      pendingLabel: '[PENDING: GitHub / live demo]',
    },
  },
  heroFigure: {
    number: '01',
    src: '[PENDING]',
    caption: 'MediFlow HMS primary workspace',
    alt: 'MediFlow HMS overview screenshot',
  },
  problem:
    'In a hospital, one patient record passes through reception, nursing, a doctor and billing. Each role needs different access, and errors at handovers are costly. MediFlow brings these workflows into one system, where each role sees only what it needs.',
  contribution: {
    intro:
      'Built by a team of five. This table shows which parts I worked on myself and which were shared.',
    rows: [
      { module: 'Authentication and RBAC', myPart: '[PENDING]' },
      { module: 'Patients', myPart: '[PENDING]' },
      { module: 'Doctors', myPart: '[PENDING]' },
      { module: 'Appointments and availability', myPart: '[PENDING]' },
      { module: 'Prescriptions and history', myPart: '[PENDING]' },
      { module: 'Billing and invoices', myPart: '[PENDING]' },
      { module: 'Email notifications', myPart: '[PENDING]' },
      { module: 'Follow-ups', myPart: '[PENDING]' },
      { module: 'Frontend dashboards', myPart: '[PENDING]' },
    ],
  },
  architecture: {
    caption: 'System request flow and auth boundary',
    notes: [
      { label: 'Authentication method', value: '[PENDING]' },
      { label: 'Password hashing', value: '[PENDING]' },
      { label: 'Email service', value: '[PENDING]' },
    ],
  },
  workflows: [
    {
      id: 'patients-doctors',
      title: 'Patients and doctors',
      description: 'Registration and management of patient and doctor records.',
      figureNumber: '04',
      src: '/figures/mediflow-patients-sample.webp',
      caption: 'Patient and doctor record views (sample)',
    },
    {
      id: 'appointments',
      title: 'Appointments',
      description:
        'Scheduling against doctor availability, with confirmation emails.',
      figureNumber: '05',
      src: '/figures/mediflow-appointments-sample.webp',
      caption: 'Appointment scheduling and availability (sample)',
    },
    {
      id: 'prescriptions',
      title: 'Prescriptions and history',
      description: "Prescriptions linked to a patient's medical history.",
      figureNumber: '06',
      src: '/figures/mediflow-prescriptions-sample.webp',
      caption: 'Prescriptions and linked medical history (sample)',
    },
    {
      id: 'billing',
      title: 'Billing',
      description: 'Invoice generation.',
      figureNumber: '07',
      src: '/figures/mediflow-billing-sample.webp',
      caption: 'Billing and invoice generation (sample)',
    },
    {
      id: 'follow-ups',
      title: 'Follow-ups',
      description: 'Follow-up management for patients.',
      figureNumber: '08',
      src: '/figures/mediflow-followups-sample.webp',
      caption: 'Patient follow-up tracking (sample)',
    },
  ],
  database: {
    schema: {
      tables: [],
      relations: [],
    },
    pendingCaption:
      'ER diagram [PENDING: reconstructed from the actual MySQL schema]',
    designNotes: '[PENDING]',
  },
  challenges: [
    {
      id: 'challenge-1',
      problem: '[PENDING]',
      tried: '[PENDING]',
      worked: '[PENDING]',
    },
    {
      id: 'challenge-2',
      problem: '[PENDING]',
      tried: '[PENDING]',
      worked: '[PENDING]',
    },
    {
      id: 'challenge-3',
      problem: '[PENDING]',
      tried: '[PENDING]',
      worked: '[PENDING]',
    },
  ],
  whatIdChange: '[PENDING]',
  nextCase: {
    label: 'Next case: No Onion No Garlic',
    to: '/work/no-onion-no-garlic',
  },
};

export const noOnionCaseStudy = {
  slug: 'no-onion-no-garlic',
  eyebrow: 'CASE 02 / FULL STACK',
  title: 'No Onion No Garlic',
  paragraph:
    'A website for discovering Jain food (no onion, no garlic), with a browsable catalogue. I worked on both the frontend and the backend.',
  meta: {
    stack: '[PENDING]',
    status: '[PENDING]',
    live: 'https://www.noonionnogarlic.com/',
    github: '',
  },
  figures: [
    {
      number: '01',
      src: '/figures/no-onion-sample.webp',
      caption: 'Catalogue overview (sample)',
    },
    {
      number: '02',
      src: '/figures/no-onion-detail-sample.webp',
      caption: 'Item detail view (sample)',
    },
  ],
  features: '[PENDING: feature list]',
  contribution: '[PENDING]',
  prevCase: {
    label: 'Previous case: MediFlow HMS',
    to: '/work/mediflow',
  },
};

export const skills = {
  columns: ['Regularly used', 'Have also used'],
  rows: [
    {
      category: 'Frontend',
      regularlyUsed: ['React.js', 'JavaScript', 'HTML', 'CSS', 'Tailwind CSS'],
      haveAlsoUsed: ['Bootstrap'],
    },
    {
      category: 'Backend',
      regularlyUsed: [
        'Node.js',
        'Express.js',
        'REST APIs',
        'role-based access control',
      ],
      haveAlsoUsed: ['Python', 'Django'],
    },
    {
      category: 'Data',
      regularlyUsed: ['MySQL'],
      haveAlsoUsed: [{ name: 'MongoDB', status: '[PENDING]' }],
    },
    {
      category: 'Tools',
      regularlyUsed: ['Git', 'GitHub', 'Postman', 'VS Code'],
      haveAlsoUsed: ['XAMPP'],
    },
  ],
};

export const about = {
  location: site.location,
  portrait: {
    src: '/about/about.webp',
    alt: 'Portrait of Sparsh Garg',
    width: 900,
    height: 1124,
  },
  pullSentence:
    'I build both sides of the app, from MySQL tables to React dashboards.',
  paragraphs: [
    {
      prefix: "I'm a computer science student at JIET, Jodhpur, graduating in ",
      pendingYear: '[PENDING: 2028]',
      suffix:
        '. I build full stack web applications, mostly with React, Node.js and Express on a relational database.',
    },
    {
      text: "My internship at Developers Street was my first time working in a shared codebase with a team of five. I'm looking for an internship where I can keep building on a real team.",
    },
  ],
  education: {
    degree: 'B.TECH, COMPUTER SCIENCE ENGINEERING',
    institution: 'JIET, JODHPUR',
    graduationYears: '[PENDING: years]',
    cgpa: {
      value: '[PENDING: show or hide]',
      show: false,
    },
  },
  now: [
    {
      label: 'Studying',
      type: 'studying',
      value: 'B.Tech, Computer Science Engineering, JIET Jodhpur',
    },
    {
      label: 'Looking for',
      value:
        'A full stack developer internship, remote or on-site, starting at the beginning of my fourth year.',
    },
    {
      label: 'Practising',
      value: 'Data structures and algorithms.',
    },
    {
      label: 'Planning next',
      value:
        'A full stack e-commerce app and a cloud storage app. Neither is built yet.',
    },
  ],
};

export const contact = {
  heading: 'Looking for a full stack intern?',
  pageHeading: 'Get in touch.',
  body: "I'm open to internships, remote or on-site. The easiest way to reach me is email.",
  intro:
    "I'm looking for a full stack developer internship, remote or on-site, starting at the beginning of my fourth year. Email is the fastest way to reach me.",
  email: site.email,
  linkedin: site.linkedin,
  github: site.github,
  resumeUrl: site.resumeUrl,
  resumeRoute: '/resume',
  location: site.location,
  timezone: 'Asia/Kolkata',
  availability: site.availability,
  reasons: ['Internship', 'Interview', 'Project', 'Something else'],
  subjects: {
    Internship: 'Internship opportunity',
    Interview: 'Interview request',
    Project: 'Project enquiry',
    'Something else': 'Hello from your portfolio',
  },
};
