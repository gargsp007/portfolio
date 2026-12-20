# Content Pending Confirmation

Every unconfirmed item in `src/data/content.js` is stored as the literal string `"[PENDING]"` and rendered visibly via `<PendingValue />` (mono, accent underline) so nothing unconfirmed can be mistaken for fact.

## Site / Global (`site`)
- `site.resumeUrl`: Currently `""` (empty string; all resume links remain hidden until a URL is provided).

## Experience (`experience[0]` — Hospital Management System Internship)
- `organization`: `[PENDING]` — Company or hospital/organization name.
- `title`: `[PENDING]` — Verified job/internship title.
- `dates`: `[PENDING]` — Start and end dates.
- `duration`: `[PENDING]` — Verified duration (e.g., weeks/months).

## Projects (`projects[0]` — Six-Role Hospital Management System)
- `status`: `[PENDING]` — Deployment / project status.
- `links.live`: `[PENDING]` — Live URL (or confirm none).
- `links.repo`: `[PENDING]` — GitHub repository URL (or confirm private).
- `screenshot`: `[PENDING]` — Asset path under `/figures/` (currently renders "Screenshot pending" frame).

## Case Study (`caseStudy`)
- `meta.role`: `[PENDING]` — Specific role/responsibilities within the team of 5.
- `meta.dates`: `[PENDING]` — Internship dates.
- `meta.duration`: `[PENDING]` — Internship duration.
- `meta.stack`: `[PENDING]` — Verified tech stack used in the project.
- `figures[0].src`: `[PENDING]` — Architecture diagram asset in `public/figures/`.
- `figures[1].src`: `[PENDING]` — Primary workflow screenshot asset in `public/figures/`.

## Skills (`skills.categories`)
- `Node.js / Express` (`status`): `[PENDING]` — Confirm exact backend framework/runtime experience.
- `MongoDB` (`status`): `[PENDING]` — Confirm MongoDB usage/status.

## About / Education (`about.education`)
- `institution`: `[PENDING]` — University/college name.
- `graduationYears`: `[PENDING]` — Start and expected graduation years.
- `cgpa.value`: `[PENDING]` (`show: false` until confirmed and opted in).
