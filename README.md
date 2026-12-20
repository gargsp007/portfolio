# Sparsh Garg — Portfolio

Personal portfolio for Sparsh Garg built with Vite, React (JSX), Tailwind CSS v4, `react-router-dom`, `motion`, and `lenis`. Self-hosted typography: **Bricolage Grotesque Variable**, **Hanken Grotesk**, and **Geist Variable**.

## Development

```bash
npm install
npm run dev
```

## Sample Mode (`SAMPLE_MODE`)

Unconfirmed facts and placeholder screenshots are kept separate from `src/data/content.js`:

- `src/data/config.js` exports `SAMPLE_MODE = true` for review builds.
- `src/data/sampleContent.js` merges temporary sample values from `CONTENT_SAMPLE.md` only into `[PENDING]` or empty fields.
- Sample images live in `public/figures/sample/` with source credits in `public/figures/sample/CREDITS.md`.
- While `SAMPLE_MODE = true`, `<meta name="robots" content="noindex, nofollow">` is emitted.

### Production Build Guard

`npm run build` runs `prebuild` (`scripts/check-samples.mjs`), which fails if `SAMPLE_MODE` is `true` or any files remain in `public/figures/sample/`.

- To build a review preview with sample data enabled:
  ```bash
  ALLOW_SAMPLE=1 npm run build
  ```
  (On Windows PowerShell: `$env:ALLOW_SAMPLE="1"; npm run build`)
- Before final production deployment, set `SAMPLE_MODE = false` in `src/data/config.js`, replace `[PENDING]` items in `src/data/content.js` and `src/data/permissions.js`, and remove `public/figures/sample/`.
