import { useEffect, useRef } from 'react';
import { useInView, useScroll, useVelocity } from 'motion/react';
import { isPending, skills } from '../data/sampleContent';
import { useMotionLevel } from '../lib/motion';

// Derive ticker items strictly from "Regularly used" skills in content.js,
// excluding anything marked [PENDING].
const TICKER_ITEMS = skills.rows.flatMap((row) =>
  row.regularlyUsed
    .filter((item) =>
      typeof item === 'string'
        ? !isPending(item)
        : !isPending(item.status) && !isPending(item.name)
    )
    .map((item) => ({
      category: row.category.toUpperCase(),
      name: typeof item === 'string' ? item : item.name,
    }))
);

function TickerSequence({ seqRef }) {
  return (
    <div ref={seqRef} className="flex items-center shrink-0">
      {TICKER_ITEMS.map((item, idx) => (
        <div key={`${item.category}-${item.name}`} className="flex items-center">
          <div className="px-[clamp(28px,4vw,56px)] flex flex-col items-start">
            <span className="label text-[12px] text-ink leading-none mb-1.5">
              {item.category}
            </span>
            <span className="font-display font-bold text-[clamp(2rem,5vw,4rem)] leading-none tracking-[-0.03em] text-ink whitespace-nowrap">
              {item.name}
            </span>
          </div>
          <span
            aria-hidden="true"
            className={`inline-block w-[14px] h-[14px] shrink-0 mt-3 ${
              idx % 2 === 0 ? 'bg-ink' : 'bg-coral'
            }`}
          />
        </div>
      ))}
    </div>
  );
}

/**
 * Sage tech-stack ticker with velocity coupling in "full" mode:
 * speeds up up to 2.5x proportional to scroll velocity, reverses when scrolling up,
 * and eases back to base direction within 600ms after stopping.
 * Constant speed in "lite"; static wrapped fallback in "none".
 */
export function TextTicker() {
  const motionLevel = useMotionLevel();
  const sectionRef = useRef(null);
  const trackRef = useRef(null);
  const seqRef = useRef(null);
  const inView = useInView(sectionRef, { margin: '100px 0px' });

  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);

  const hoveredRef = useRef(false);
  const offsetRef = useRef(0);
  const smoothedBoostRef = useRef(0);
  const directionRef = useRef(-1); // -1 = left, +1 = right

  useEffect(() => {
    if (motionLevel === 'none' || !inView) return undefined;

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const seqWidth = seqRef.current?.offsetWidth || 1200;
      const baseSpeed = seqWidth / 36; // matches 36s loop

      if (!hoveredRef.current && trackRef.current) {
        let multiplier = -1;

        if (motionLevel === 'full') {
          const rawVel = scrollVelocity.get();
          // Normalized velocity boost (0 to 1.5 -> total 1x to 2.5x)
          const absVel = Math.abs(rawVel);
          const targetBoost = Math.min(1.5, absVel / 900);

          if (rawVel > 40) directionRef.current = -1;
          else if (rawVel < -40) directionRef.current = 1;
          else {
            // Ease back toward base direction (-1) within ~600ms after scroll stops
            directionRef.current +=
              (-1 - directionRef.current) * (1 - Math.exp(-dt * 5));
          }

          // Spring-free low-pass filter on boost (~600ms decay)
          smoothedBoostRef.current +=
            (targetBoost - smoothedBoostRef.current) * (1 - Math.exp(-dt * 5.5));

          multiplier = directionRef.current * (1 + smoothedBoostRef.current);
        }

        offsetRef.current += baseSpeed * multiplier * dt;

        if (offsetRef.current <= -seqWidth) {
          offsetRef.current += seqWidth;
        } else if (offsetRef.current > 0) {
          offsetRef.current -= seqWidth;
        }

        trackRef.current.style.transform = `translate3d(${offsetRef.current}px, 0, 0)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [inView, motionLevel, scrollVelocity]);

  return (
    <section
      ref={sectionRef}
      aria-label="Regularly used stack"
      onMouseEnter={() => {
        hoveredRef.current = true;
      }}
      onMouseLeave={() => {
        hoveredRef.current = false;
      }}
      className="w-full bg-sage text-ink border-t border-b border-ink/30 overflow-hidden mb-24"
    >
      {/* Screen-reader accessible list */}
      <ul className="sr-only">
        {TICKER_ITEMS.map((item) => (
          <li key={item.name}>
            {item.category}: {item.name}
          </li>
        ))}
      </ul>

      {motionLevel === 'none' ? (
        <div aria-hidden="true" className="py-8">
          <div className="flex editorial-container flex-wrap items-center gap-y-6">
            {TICKER_ITEMS.map((item, idx) => (
              <div
                key={`static-${item.name}`}
                className="flex items-center gap-[clamp(20px,3vw,40px)] mr-[clamp(20px,3vw,40px)]"
              >
                <div className="flex flex-col items-start">
                  <span className="label text-[12px] text-ink leading-none mb-1.5">
                    {item.category}
                  </span>
                  <span className="font-display font-bold text-[clamp(1.75rem,4vw,3rem)] leading-none tracking-[-0.03em] text-ink">
                    {item.name}
                  </span>
                </div>
                {idx < TICKER_ITEMS.length - 1 && (
                  <span
                    className={`inline-block w-[14px] h-[14px] shrink-0 mt-3 ${
                      idx % 2 === 0 ? 'bg-ink' : 'bg-coral'
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div aria-hidden="true" className="py-8">
          <div
            ref={trackRef}
            className="flex w-max will-change-transform"
          >
            <TickerSequence seqRef={seqRef} />
            <TickerSequence />
          </div>
        </div>
      )}
    </section>
  );
}
