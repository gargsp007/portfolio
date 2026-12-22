import { useRef } from 'react';
import { motion, useInView, useScroll, useTransform } from 'motion/react';
import { DURATION, EASE, STAGGER, VIEWPORT, useMotionLevel } from '../lib/motion';
import { useLoaderReady } from '../lib/revealController';

/**
 * Splits text into accessible words that rise once from an overflow mask.
 */
export function SplitWords({
  as: Tag = 'p',
  text,
  delay = 0,
  className = '',
}) {
  const motionLevel = useMotionLevel();
  const loaderReady = useLoaderReady();
  const ref = useRef(null);
  const inView = useInView(ref, VIEWPORT);
  const words = text.split(/\s+/).filter(Boolean);

  if (motionLevel === 'none') {
    return <Tag className={className}>{text}</Tag>;
  }

  return (
    <Tag ref={ref} aria-label={text} className={className}>
      <span aria-hidden="true" className="inline">
        {words.map((word, idx) => (
          <span
            key={`${word}-${idx}`}
            className="inline-block overflow-hidden align-bottom"
          >
            <motion.span
              className="inline-block"
              initial={{ y: '110%' }}
              animate={loaderReady && inView ? { y: '0%' } : { y: '110%' }}
              transition={{
                duration: DURATION.base,
                delay: delay + idx * STAGGER.words,
                ease: EASE,
              }}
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

function ScrubWord({ word, progress, start, end, isLast }) {
  const color = useTransform(progress, [start, end], ['#5E5C52', '#1A1916']);
  return (
    <>
      <motion.span style={{ color }}>{word}</motion.span>
      {!isLast ? ' ' : ''}
    </>
  );
}

/**
 * ScrubWords — words shift color from mute (#5E5C52, >= 5.24:1 on sand) to
 * ink (#1A1916) linearly with scroll progress through the element.
 * Color only, never opacity.
 */
export function ScrubWords({ as: Tag = 'h2', text, className = '' }) {
  const motionLevel = useMotionLevel();
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 0.85', 'end 0.45'],
  });

  if (motionLevel === 'none') {
    return <Tag className={className}>{text}</Tag>;
  }

  const words = text.split(/\s+/).filter(Boolean);
  const count = words.length;

  return (
    <Tag ref={ref} aria-label={text} className={className}>
      <span aria-hidden="true">
        {words.map((word, idx) => {
          const start = idx / Math.max(1, count * 1.15);
          const end = Math.min(1, start + 0.35);
          return (
            <ScrubWord
              key={`${word}-${idx}`}
              word={word}
              progress={scrollYProgress}
              start={start}
              end={end}
              isLast={idx === count - 1}
            />
          );
        })}
      </span>
    </Tag>
  );
}
