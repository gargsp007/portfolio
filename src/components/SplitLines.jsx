import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion, useInView } from 'motion/react';
import { DURATION, EASE, STAGGER, VIEWPORT, useMotionLevel } from '../lib/motion';
import { useLoaderReady } from '../lib/revealController';

/**
 * Splits a heading into measured visual lines (or words when mode="words"),
 * each inside an overflow-hidden mask rising from translateY(110%) to 0.
 * Re-measures after document.fonts.ready and on debounced resize without
 * re-running the intro animation.
 */
export function SplitLines({
  as: Tag = 'h2',
  text,
  children,
  mode = 'lines',
  delay = 0,
  immediate = false,
  className = '',
}) {
  const plainText = text || (typeof children === 'string' ? children : '');
  const motionLevel = useMotionLevel();
  const loaderReady = useLoaderReady();
  const containerRef = useRef(null);
  const measureRef = useRef(null);
  const inView = useInView(containerRef, VIEWPORT);

  const [lines, setLines] = useState(null);
  const [hasPlayed, setHasPlayed] = useState(false);
  const [animating, setAnimating] = useState(false);

  const measureLines = useCallback(() => {
    if (mode === 'words' || !measureRef.current || !plainText) return;
    const wordEls = Array.from(measureRef.current.children);
    if (wordEls.length === 0) return;

    const grouped = [];
    let currentTop = null;
    let currentWords = [];

    for (const el of wordEls) {
      const top = Math.round(el.getBoundingClientRect().top);
      if (currentTop === null || Math.abs(top - currentTop) <= 4) {
        currentTop = currentTop ?? top;
        currentWords.push(el.textContent);
      } else {
        grouped.push(currentWords.join(' '));
        currentTop = top;
        currentWords = [el.textContent];
      }
    }
    if (currentWords.length > 0) {
      grouped.push(currentWords.join(' '));
    }
    if (grouped.length > 0) {
      setLines(grouped);
    }
  }, [mode, plainText]);

  useLayoutEffect(() => {
    if (mode === 'words' || motionLevel === 'none') return undefined;
    measureLines();
    return undefined;
  }, [measureLines, mode, motionLevel]);

  useEffect(() => {
    if (mode === 'words' || motionLevel === 'none') return undefined;

    let cancelled = false;
    let resizeTimer = null;

    const runMeasure = () => {
      if (!cancelled) {
        requestAnimationFrame(measureLines);
      }
    };

    if (document.fonts?.ready) {
      document.fonts.ready.then(runMeasure);
    }

    const onResize = () => {
      if (resizeTimer) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(runMeasure, 150);
    };

    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      cancelled = true;
      window.removeEventListener('resize', onResize);
      if (resizeTimer) window.clearTimeout(resizeTimer);
    };
  }, [measureLines, mode, motionLevel]);

  const shouldReveal =
    motionLevel === 'none' || (loaderReady && (immediate || inView || hasPlayed));

  useEffect(() => {
    if (shouldReveal && !hasPlayed) {
      setHasPlayed(true);
    }
  }, [shouldReveal, hasPlayed]);

  if (motionLevel === 'none') {
    return <Tag className={className}>{plainText}</Tag>;
  }

  if (mode === 'words') {
    const words = plainText.split(/\s+/).filter(Boolean);
    return (
      <Tag ref={containerRef} aria-label={plainText} className={className}>
        <span aria-hidden="true" className="inline">
          {words.map((word, idx) => (
            <span
              key={`${word}-${idx}`}
              className="inline-block overflow-hidden align-bottom"
            >
              <motion.span
                className="inline-block"
                initial={hasPlayed ? false : { y: '110%' }}
                animate={shouldReveal ? { y: '0%' } : { y: '110%' }}
                transition={{
                  duration: DURATION.base,
                  delay: delay + idx * STAGGER.words,
                  ease: EASE,
                }}
                onAnimationStart={() => setAnimating(true)}
                onAnimationComplete={() => {
                  if (idx === words.length - 1) setAnimating(false);
                }}
                style={{ willChange: animating ? 'transform' : 'auto' }}
              >
                {word}
              </motion.span>
              {idx < words.length - 1 ? '\u00A0' : ''}
            </span>
          ))}
        </span>
      </Tag>
    );
  }

  const wordsForMeasure = plainText.split(/\s+/).filter(Boolean);
  const renderedLines = lines || [plainText];

  return (
    <Tag
      ref={containerRef}
      aria-label={plainText}
      className={`relative ${className}`.trim()}
    >
      {/* Hidden inline word-measurer matching exact typography & width */}
      <span
        ref={measureRef}
        aria-hidden="true"
        className="invisible pointer-events-none absolute inset-x-0 top-0 select-none"
      >
        {wordsForMeasure.map((w, i) => (
          <span key={`${w}-${i}`} className="inline-block">
            {w}
            {i < wordsForMeasure.length - 1 ? '\u00A0' : ''}
          </span>
        ))}
      </span>

      <span aria-hidden="true" className="block">
        {renderedLines.map((line, idx) => (
          <span key={`${idx}-${line}`} className="block overflow-hidden">
            <motion.span
              className="block"
              initial={hasPlayed ? false : { y: '110%' }}
              animate={shouldReveal ? { y: '0%' } : { y: '110%' }}
              transition={{
                duration: DURATION.base,
                delay: delay + idx * STAGGER.lines,
                ease: EASE,
              }}
              onAnimationStart={() => setAnimating(true)}
              onAnimationComplete={() => {
                if (idx === renderedLines.length - 1) setAnimating(false);
              }}
              style={{ willChange: animating ? 'transform' : 'auto' }}
            >
              {line}
            </motion.span>
          </span>
        ))}
      </span>
    </Tag>
  );
}
