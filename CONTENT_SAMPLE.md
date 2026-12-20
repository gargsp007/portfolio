# Sample Content Inventory

All temporary sample values live in `src/data/sampleContent.js` and `src/data/permissions.js` (when `SAMPLE_MODE = true` in `src/data/config.js`) plus `public/figures/sample/`. `src/data/content.js` itself retains every `[PENDING]` marker untouched.

| Field | Sample Value | Action |
| --- | --- | --- |
| `experience[0].datesAndDuration` | `Apr 2026 – Jun 2026` | Replace with real value |
| `experience[0].titleNote` | *(verify marker hidden)* | Replace with real value |
| `about.paragraphs[0].pendingYear` | `2028` | Replace with real value |
| `about.education.graduationYears` | `2024 – 2028` | Replace with real value |
| `skills.rows[2].haveAlsoUsed` | `MongoDB` *(no pending marker)* | Replace with real value |
| `projects[0].links.repo` | `https://github.com/Sparsh-Garg07` | Replace with real value |
| `projects[0].screenshot` | `/figures/sample/mediflow-01.webp` | Replace with real value |
| `projects[1].stack` | `React, JavaScript, Node.js, Express` | Replace with real value |
| `projects[1].status` | `Completed` | Replace with real value |
| `projects[1].links.repo` | `https://github.com/Sparsh-Garg07` | Replace with real value |
| `projects[1].screenshot` | `/figures/sample/no-onion-01.webp` | Replace with real value |
| `caseStudy.meta.period` | `Apr 2026 – Jun 2026` | Replace with real value |
| `caseStudy.meta.links.github` | `https://github.com/Sparsh-Garg07` | Replace with real value |
| `caseStudy.heroFigure.src` | `/figures/sample/mediflow-01.webp` | Replace with real value |
| `caseStudy.contribution.rows` | `Shared / Mine / Teammate` per module | Replace with real value |
| `caseStudy.architecture.notes` | `JWT access tokens...`, `bcrypt`, `Nodemailer over SMTP` | Replace with real value |
| `caseStudy.workflows[0..4].src` | `/figures/sample/mediflow-02.webp` .. `mediflow-06.webp` | Replace with real value |
| `caseStudy.database.schema` | 6 tables (`users`, `patients`, `doctors`, `appointments`, `prescriptions`, `invoices`) | Replace with real value |
| `caseStudy.database.designNotes` | Sample schema notes | Replace with real value |
| `caseStudy.challenges[0..2]` | 3 sample architecture/workflow challenges | Replace with real value |
| `caseStudy.whatIdChange` | Sample reflection | Replace with real value |
| `permissions.js` | `verified: true`, 5-module RBAC matrix, `authorize(roles)` caption | Replace with real value |
| `noOnionCaseStudy.meta` | `React, JavaScript, Node.js, Express`, `Completed`, GitHub profile | Replace with real value |
| `noOnionCaseStudy.figures[0..1]` | `/figures/sample/no-onion-01.webp`, `/figures/sample/no-onion-02.webp` | Replace with real value |
| `noOnionCaseStudy.features` | 5 catalogue features | Replace with real value |
| `noOnionCaseStudy.contribution` | `Frontend and backend.` | Replace with real value |
