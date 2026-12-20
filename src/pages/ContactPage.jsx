import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView } from 'motion/react';
import { Button, DrawRule, Reveal, Section, SplitLines } from '../components';
import { contact } from '../data/sampleContent';
import { SAMPLE_MODE } from '../data/config';
import { DURATION, EASE, STAGGER, VIEWPORT, useMotionLevel } from '../lib/motion';

function getIstTime() {
  return `${new Intl.DateTimeFormat('en-IN', {
    timeZone: contact.timezone || 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date())} IST`;
}

/**
 * Dedicated /contact page: email-first layout with channel rows, local time,
 * no-backend coral message helper (mailto, copy, Gmail), and sand closing band.
 */
export function ContactPage() {
  const motionLevel = useMotionLevel();
  const reduced = motionLevel === 'none';

  const [emailCopied, setEmailCopied] = useState(false);
  const [msgCopied, setMsgCopied] = useState(false);
  const [istTime, setIstTime] = useState(getIstTime);
  const [mountTimeText] = useState(() => `Local time in Jodhpur is ${getIstTime()}`);

  const [reason, setReason] = useState(contact.reasons?.[0] || 'Internship');
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [message, setMessage] = useState('');

  const emailTimerRef = useRef(null);
  const msgTimerRef = useRef(null);
  const panelRef = useRef(null);
  const panelInView = useInView(panelRef, VIEWPORT);

  const showResume = Boolean(contact.resumeUrl) || SAMPLE_MODE;

  useEffect(() => {
    const id = window.setInterval(() => {
      setIstTime(getIstTime());
    }, 60000);
    return () => {
      window.clearInterval(id);
      if (emailTimerRef.current) window.clearTimeout(emailTimerRef.current);
      if (msgTimerRef.current) window.clearTimeout(msgTimerRef.current);
    };
  }, []);

  const copyText = async (text, onDone, timerRef) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      onDone(true);
      if (timerRef.current) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => onDone(false), 2000);
    } catch {
      onDone(false);
    }
  };

  // Compose mailto and Gmail links purely on client
  const baseSubject = contact.subjects?.[reason] || 'Hello from your portfolio';
  const companyTrimmed = company.trim();
  const nameTrimmed = name.trim();
  const msgTrimmed = message.trim();

  const subject = companyTrimmed
    ? `${baseSubject} at ${companyTrimmed}`
    : baseSubject;

  const body = `${msgTrimmed || 'Hi Sparsh,'}${nameTrimmed ? `\n\n— ${nameTrimmed}` : ''}`;

  const mailtoHref = `mailto:${contact.email}?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(body)}`;

  const gmailHref = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
    contact.email
  )}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  const mailtoTooLong = mailtoHref.length > 1800;

  const channels = [
    {
      name: 'LinkedIn',
      dest: 'linkedin.com/in/sparshgarg-tech',
      href: contact.linkedin,
      external: true,
    },
    {
      name: 'GitHub',
      dest: 'github.com/Sparsh-Garg07',
      href: contact.github,
      external: true,
    },
    ...(showResume
      ? [
          {
            name: 'Resume',
            dest: 'View and download the PDF',
            to: contact.resumeRoute || '/resume',
            external: false,
          },
        ]
      : []),
  ];

  return (
    <article className="w-full bg-paper text-ink">
      <Section variant="paper" rail="CONTACT">
        {/* 1. Headline + Intro */}
        <SplitLines
          as="h1"
          text={contact.pageHeading}
          delay={0.35}
          immediate
          className="m-0 font-display font-extrabold text-[clamp(48px,14vw,72px)] md:text-[clamp(56px,11vw,112px)] lg:text-[clamp(56px,9vw,144px)] leading-[0.95] tracking-[-0.03em] text-ink"
        />

        <Reveal delay={0.45}>
          <p className="mt-6 mb-0 font-sans text-[18px] md:text-[20px] leading-[1.6] text-ink max-w-[46ch] [text-wrap:pretty]">
            {contact.intro}
          </p>
        </Reveal>

        {/* 2. Two Columns (72px below intro on desktop) */}
        <div className="mt-12 lg:mt-[72px] grid grid-cols-1 lg:grid-cols-12 gap-y-12 lg:gap-x-[clamp(48px,6vw,96px)] items-start">
          {/* LEFT (cols 1-7) */}
          <div className="lg:col-span-7 min-w-0">
            {/* a) Email Block */}
            <Reveal className="space-y-5">
              <div>
                <a
                  href={`mailto:${contact.email}`}
                  className="inline-block font-display font-bold text-[clamp(22px,7vw,32px)] md:text-[clamp(28px,4vw,60px)] leading-[1.08] tracking-[-0.02em] text-ink [overflow-wrap:anywhere] text-wipe-link text-wipe-link-thick focus-visible:outline-2 focus-visible:outline-ink focus-visible:outline-offset-4"
                >
                  {contact.email}
                </a>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Button
                  variant="filled"
                  onClick={() => copyText(contact.email, setEmailCopied, emailTimerRef)}
                  className="w-full md:w-auto min-h-[52px]"
                >
                  {emailCopied ? 'Copied' : 'Copy email'}
                </Button>
                <span className="sr-only" aria-live="polite">
                  {emailCopied ? 'Email address copied to clipboard.' : ''}
                </span>
              </div>
            </Reveal>

            {/* b) Channel Rows (48px below) */}
            <div className="mt-12">
              {channels.map((ch, idx) => {
                const rowInner = (
                  <motion.div
                    initial={reduced ? false : { opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={VIEWPORT}
                    transition={
                      reduced
                        ? { duration: 0 }
                        : {
                            duration: DURATION.base,
                            delay: idx * STAGGER.rows,
                            ease: EASE,
                          }
                    }
                    className="py-[18px] md:py-[22px] px-4 -mx-4 rounded-[6px] transition-colors duration-200 hover:bg-sage flex flex-col gap-[6px] md:flex-row md:items-baseline md:justify-between"
                  >
                    <span className="font-display font-bold text-[24px] leading-none text-ink">
                      {ch.name}
                    </span>
                    <span className="font-sans text-[18px] text-ink">
                      {ch.dest}
                      {ch.external && (
                        <span className="sr-only"> (opens in a new tab)</span>
                      )}
                    </span>
                  </motion.div>
                );

                return (
                  <div key={ch.name}>
                    <DrawRule delay={idx * STAGGER.rows} />
                    {ch.external ? (
                      <a
                        href={ch.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block text-ink no-underline rounded-[6px] focus-visible:outline-2 focus-visible:outline-ink focus-visible:outline-offset-2"
                      >
                        {rowInner}
                      </a>
                    ) : (
                      <Link
                        to={ch.to}
                        className="block text-ink no-underline rounded-[6px] focus-visible:outline-2 focus-visible:outline-ink focus-visible:outline-offset-2"
                      >
                        {rowInner}
                      </Link>
                    )}
                  </div>
                );
              })}
              <DrawRule delay={channels.length * STAGGER.rows} />
            </div>

            {/* c) Based-in Block (48px below) */}
            <Reveal className="mt-12 space-y-5">
              <div className="space-y-1">
                <div className="label text-[12px] md:text-[13px] text-mute">
                  BASED IN
                </div>
                <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                  <span className="font-sans text-[20px] text-ink">
                    {contact.location}
                  </span>
                  <span aria-hidden="true" className="label text-[12px] text-mute">
                    {istTime}
                  </span>
                  <span className="sr-only">{mountTimeText}</span>
                </div>
              </div>

              <div className="space-y-1">
                <div className="label text-[12px] md:text-[13px] text-mute">
                  AVAILABILITY
                </div>
                <p className="m-0 font-sans text-[18px] text-ink">
                  {contact.availability}
                </p>
              </div>
            </Reveal>
          </div>

          {/* RIGHT (cols 8-12): Sticky Coral Message Helper Panel */}
          <div
            ref={panelRef}
            className="lg:col-start-8 lg:col-span-5 lg:sticky lg:top-24 min-w-0"
          >
            <motion.div
              initial={reduced ? false : { clipPath: 'inset(0 100% 0 0)' }}
              animate={
                reduced || panelInView
                  ? { clipPath: 'inset(0 0% 0 0)' }
                  : { clipPath: 'inset(0 100% 0 0)' }
              }
              transition={
                reduced
                  ? { duration: 0 }
                  : { duration: DURATION.base, ease: EASE }
              }
              className="bg-coral rounded-[6px] p-5 md:p-[clamp(24px,2.5vw,36px)] text-ink"
            >
              <motion.h2
                initial={reduced ? false : { opacity: 0, y: 12 }}
                animate={
                  reduced || panelInView
                    ? { opacity: 1, y: 0 }
                    : { opacity: 0, y: 12 }
                }
                transition={
                  reduced
                    ? { duration: 0 }
                    : { duration: DURATION.base, delay: 0.09, ease: EASE }
                }
                className="m-0 font-display font-bold text-[28px] leading-[1.1] tracking-[-0.02em] text-ink"
              >
                Write a message
              </motion.h2>

              <form
                onSubmit={(e) => e.preventDefault()}
                noValidate
                className="mt-6 space-y-5"
              >
                {/* Reasons radiogroup */}
                <motion.fieldset
                  initial={reduced ? false : { opacity: 0, y: 12 }}
                  animate={
                    reduced || panelInView
                      ? { opacity: 1, y: 0 }
                      : { opacity: 0, y: 12 }
                  }
                  transition={
                    reduced
                      ? { duration: 0 }
                      : {
                          duration: DURATION.base,
                          delay: 0.18,
                          ease: EASE,
                        }
                  }
                  className="m-0 p-0 border-0 space-y-2.5"
                >
                  <legend className="sr-only">Message options</legend>
                  <div className="label text-[12px] text-ink">
                    I&apos;m writing about
                  </div>
                  <div
                    role="radiogroup"
                    aria-label="I'm writing about"
                    className="flex flex-wrap gap-x-5 gap-y-2"
                  >
                    {(contact.reasons || []).map((r) => {
                      const selected = reason === r;
                      return (
                        <label
                          key={r}
                          className="relative min-h-[40px] inline-flex items-center cursor-pointer label text-[13px] text-ink focus-within:outline-2 focus-within:outline-ink focus-within:outline-offset-2"
                        >
                          <input
                            type="radio"
                            name="reason"
                            value={r}
                            checked={selected}
                            onChange={() => setReason(r)}
                            className="sr-only"
                          />
                          <span>{r}</span>
                          <span
                            aria-hidden="true"
                            style={{
                              transform: selected ? 'scaleX(1)' : 'scaleX(0)',
                              transformOrigin: 'left center',
                            }}
                            className="absolute left-0 right-0 bottom-1.5 h-[2px] bg-ink transition-transform duration-[250ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
                          />
                        </label>
                      );
                    })}
                  </div>
                </motion.fieldset>

                {/* Fields */}
                <motion.div
                  initial={reduced ? false : { opacity: 0, y: 12 }}
                  animate={
                    reduced || panelInView
                      ? { opacity: 1, y: 0 }
                      : { opacity: 0, y: 12 }
                  }
                  transition={
                    reduced
                      ? { duration: 0 }
                      : {
                          duration: DURATION.base,
                          delay: 0.27,
                          ease: EASE,
                        }
                  }
                  className="space-y-4"
                >
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block mb-2 font-sans text-[16px] font-medium text-ink"
                    >
                      Your name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      autoComplete="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full min-h-[52px] p-[14px] rounded-[6px] bg-paper border-[1.5px] border-ink font-sans text-[16px] text-ink focus-visible:outline-2 focus-visible:outline-ink focus-visible:outline-offset-2"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-company"
                      className="block mb-2 font-sans text-[16px] font-medium text-ink"
                    >
                      Company (optional)
                    </label>
                    <input
                      id="contact-company"
                      type="text"
                      autoComplete="organization"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      className="w-full min-h-[52px] p-[14px] rounded-[6px] bg-paper border-[1.5px] border-ink font-sans text-[16px] text-ink focus-visible:outline-2 focus-visible:outline-ink focus-visible:outline-offset-2"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block mb-2 font-sans text-[16px] font-medium text-ink"
                    >
                      Message
                    </label>
                    <textarea
                      id="contact-message"
                      rows={5}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="w-full min-h-[140px] p-[14px] rounded-[6px] bg-paper border-[1.5px] border-ink font-sans text-[16px] leading-[1.5] text-ink resize-y focus-visible:outline-2 focus-visible:outline-ink focus-visible:outline-offset-2"
                    />
                  </div>
                </motion.div>

                <p className="m-0 label text-[12px] text-ink">
                  THIS OPENS YOUR EMAIL APP. NOTHING IS SENT FROM THIS SITE.
                </p>

                {mailtoTooLong && (
                  <p role="status" className="m-0 font-sans text-[15px] font-medium text-ink">
                    Long message: use Copy message and paste it into your email.
                  </p>
                )}

                {/* Helper Actions */}
                <div className="space-y-3 pt-1">
                  <div className="flex flex-col sm:flex-row flex-wrap gap-3">
                    {mailtoTooLong ? (
                      <Button
                        variant="filled"
                        disabled
                        className="w-full sm:w-auto min-h-[52px] opacity-60 cursor-not-allowed"
                      >
                        Open in email app
                      </Button>
                    ) : (
                      <Button
                        as="a"
                        href={mailtoHref}
                        variant="filled"
                        className="w-full sm:w-auto min-h-[52px]"
                      >
                        Open in email app
                      </Button>
                    )}

                    <Button
                      variant="outlined"
                      onClick={() =>
                        copyText(
                          `Subject: ${subject}\n\n${body}`,
                          setMsgCopied,
                          msgTimerRef
                        )
                      }
                      className="w-full sm:w-auto min-h-[52px]"
                    >
                      {msgCopied ? 'Copied' : 'Copy message'}
                    </Button>
                  </div>

                  <span className="sr-only" aria-live="polite">
                    {msgCopied ? 'Message copied to clipboard.' : ''}
                  </span>

                  <div className="flex justify-center sm:justify-start">
                    <a
                      href={gmailHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[48px] inline-flex items-center font-sans text-[16px] font-medium text-ink underline decoration-ink decoration-1 underline-offset-4 hover:decoration-2 focus-visible:outline-2 focus-visible:outline-ink focus-visible:outline-offset-4"
                    >
                      Open in Gmail
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  </div>
                </div>
              </form>
            </motion.div>
          </div>
        </div>
      </Section>

      {/* 3. Closing Sand Band */}
      <Section variant="sand">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <SplitLines
            as="h2"
            text="Not sure yet? Look at the work first."
            className="m-0 font-display font-semibold text-[clamp(28px,3.6vw,48px)] leading-[1.08] tracking-[-0.02em] text-ink max-w-[24ch]"
          />

          <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-8 shrink-0">
            <Link
              to="/#work"
              className="min-h-[48px] inline-flex items-center font-sans text-[18px] text-ink underline decoration-ink decoration-1 underline-offset-4 hover:decoration-coral hover:decoration-2 focus-visible:outline-2 focus-visible:outline-ink focus-visible:outline-offset-4"
            >
              View the work
            </Link>
            {showResume && (
              <Link
                to="/resume"
                className="min-h-[48px] inline-flex items-center font-sans text-[18px] text-ink underline decoration-ink decoration-1 underline-offset-4 hover:decoration-coral hover:decoration-2 focus-visible:outline-2 focus-visible:outline-ink focus-visible:outline-offset-4"
              >
                Read the resume
              </Link>
            )}
          </div>
        </div>
      </Section>
    </article>
  );
}
