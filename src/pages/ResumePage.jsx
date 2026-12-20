import { useState } from 'react';
import {
  Button,
  ImageFrame,
  Reveal,
  Section,
  SplitLines,
} from '../components';
import { site } from '../data/sampleContent';

/* global __RESUME_SIZE__, __RESUME_UPDATED__, __RESUME_PREVIEW_WIDTH__, __RESUME_PREVIEW_HEIGHT__ */

/**
 * /resume — Displays the original Sparsh-Garg-Resume.pdf with desktop/tablet
 * inline <object> embed, mobile page-1 WebP preview, and direct download/open actions.
 */
export function ResumePage() {
  const [previewFailed, setPreviewFailed] = useState(false);

  const pdfUrl = site.resumeUrl;
  const docxUrl = site.resumeDocxUrl;
  const resumeSize =
    typeof __RESUME_SIZE__ !== 'undefined' ? __RESUME_SIZE__ : '';
  const resumeUpdated =
    typeof __RESUME_UPDATED__ !== 'undefined' ? __RESUME_UPDATED__ : '';
  const previewWidth =
    typeof __RESUME_PREVIEW_WIDTH__ !== 'undefined'
      ? __RESUME_PREVIEW_WIDTH__
      : 1200;
  const previewHeight =
    typeof __RESUME_PREVIEW_HEIGHT__ !== 'undefined'
      ? __RESUME_PREVIEW_HEIGHT__
      : 1553;

  const metaParts = [
    resumeSize || null,
    resumeUpdated ? `Updated ${resumeUpdated}` : null,
  ].filter(Boolean);

  if (!pdfUrl && !docxUrl) {
    return (
      <Section variant="paper" rail="RESUME">
        <SplitLines
          as="h1"
          text="Resume"
          delay={0.35}
          immediate
          className="m-0 font-display font-extrabold text-[clamp(56px,10vw,120px)] leading-[0.95] tracking-[-0.03em] text-ink"
        />
        {import.meta.env.DEV && (
          <p className="mt-6 font-sans text-[18px] leading-[1.6] text-ink">
            Resume file not found in public/Sparsh-Garg-Resume.pdf.
          </p>
        )}
      </Section>
    );
  }

  return (
    <Section variant="paper" rail="RESUME">
      <div className="space-y-8">
        <div className="space-y-4">
          <SplitLines
            as="h1"
            text="Resume"
            delay={0.35}
            immediate
            className="m-0 font-display font-extrabold text-[clamp(56px,10vw,120px)] leading-[0.95] tracking-[-0.03em] text-ink"
          />
          <Reveal delay={0.45} className="space-y-4">
            <p className="m-0 font-sans text-[18px] leading-[1.6] text-ink max-w-[56ch]">
              My resume as a PDF. You can read it here or download it.
            </p>
            {metaParts.length > 0 && (
              <div className="label text-[12px] md:text-[13px] text-mute">
                {metaParts.join(' · ')}
              </div>
            )}
          </Reveal>
        </div>

        {/* Action buttons: Download PDF + Open in new tab (+ optional docx) */}
        <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3">
          {pdfUrl && (
            <>
              <Button
                as="a"
                href={pdfUrl}
                download="Sparsh-Garg-Resume.pdf"
                variant="filled"
                className="min-h-[52px]"
              >
                Download PDF
              </Button>
              <Button
                as="a"
                href={pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                variant="outlined"
                className="min-h-[52px]"
              >
                Open in new tab
                <span className="sr-only"> (opens in a new tab)</span>
              </Button>
            </>
          )}

          {docxUrl && (
            <a
              href={docxUrl}
              download="Sparsh-Garg-Resume.docx"
              className="min-h-[52px] inline-flex items-center px-2 font-sans text-[17px] text-ink underline decoration-ink decoration-1 underline-offset-4 hover:decoration-coral hover:decoration-2 focus-visible:outline-2 focus-visible:outline-ink focus-visible:outline-offset-4"
            >
              Word version (.docx)
            </a>
          )}
        </div>

        {/* Desktop & Tablet (>= 768px): embedded <object> PDF viewer */}
        {pdfUrl && (
          <div className="hidden md:block max-w-[960px] w-full">
            <ImageFrame disableScale>
              <div className="rounded-[6px] border border-rule bg-[#FFFFFF] overflow-hidden">
                <object
                  data={`${pdfUrl}#toolbar=0&navpanes=0&view=FitH`}
                  type="application/pdf"
                  title="Resume PDF"
                  className="block w-full h-[min(88vh,1100px)] bg-[#FFFFFF]"
                >
                  <div className="p-8 md:p-12 space-y-6 bg-[#FFFFFF] text-ink">
                    <p className="m-0 font-sans text-[18px] leading-[1.6] text-ink">
                      Your browser can&apos;t show PDFs here.
                    </p>
                    <div className="flex flex-wrap gap-3">
                      <Button
                        as="a"
                        href={pdfUrl}
                        download="Sparsh-Garg-Resume.pdf"
                        variant="filled"
                        className="min-h-[52px]"
                      >
                        Download PDF
                      </Button>
                      <Button
                        as="a"
                        href={pdfUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        variant="outlined"
                        className="min-h-[52px]"
                      >
                        Open in new tab
                        <span className="sr-only"> (opens in a new tab)</span>
                      </Button>
                    </div>
                  </div>
                </object>
              </div>
            </ImageFrame>
          </div>
        )}

        {/* Mobile (< 768px): page-1 WebP preview image wrapped in a link to the PDF */}
        {pdfUrl && !previewFailed && (
          <div className="md:hidden w-full">
            <ImageFrame>
              <a
                href={pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Open Sparsh Garg's resume PDF (opens in a new tab)"
                className="block rounded-[6px] border border-rule overflow-hidden bg-[#FFFFFF] focus-visible:outline-2 focus-visible:outline-ink focus-visible:outline-offset-4"
              >
                <img
                  src="/resume-preview.webp"
                  alt="First page of Sparsh Garg's resume."
                  width={previewWidth}
                  height={previewHeight}
                  loading="lazy"
                  decoding="async"
                  onError={() => setPreviewFailed(true)}
                  className="block w-full h-auto"
                />
              </a>
            </ImageFrame>
          </div>
        )}

        {/* Quiet email line below the viewer */}
        <p className="m-0 pt-2 label text-[12px] md:text-[13px] text-ink">
          Prefer to talk?{' '}
          <a
            href={`mailto:${site.email}`}
            className="text-ink underline decoration-ink decoration-1 underline-offset-4 hover:decoration-coral hover:decoration-2 focus-visible:outline-2 focus-visible:outline-ink focus-visible:outline-offset-4"
          >
            Email me
          </a>
        </p>
      </div>
    </Section>
  );
}
