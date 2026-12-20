import { useRef } from 'react';
import { motion, useInView } from 'motion/react';
import { PendingValue } from '../components';
import { DURATION, EASE, VIEWPORT, useMotionLevel } from '../lib/motion';

/**
 * v2 inline SVG architecture diagram with flat paper, sand, and coral fills,
 * 1.5px ink strokes, and SVG stroke-draw reveal on entering view.
 */
export function ArchitectureDiagram({ notes = [] }) {
  const ref = useRef(null);
  const inView = useInView(ref, VIEWPORT);
  const motionLevel = useMotionLevel();
  const reduced = motionLevel === 'none';

  const drawTransition = (delay = 0) =>
    reduced ? { duration: 0 } : { duration: DURATION.slow, delay, ease: EASE };

  return (
    <div ref={ref} className="space-y-6">
      <figure aria-label="System request flow and auth boundary" className="m-0 text-left">
        <div className="rounded-[6px] border border-rule bg-paper p-4 md:p-8 overflow-x-auto">
          <svg
            viewBox="0 0 840 220"
            className="w-full min-w-[540px] h-auto block"
            role="img"
            aria-label="Architecture diagram: React frontend to Express REST API with auth layer to MySQL"
          >
            <defs>
              <marker
                id="editorial-arrow-v2"
                viewBox="0 0 10 10"
                refX="9"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#1A1916" />
              </marker>
            </defs>

            {/* React Frontend (paper) */}
            <motion.rect
              x="16"
              y="44"
              width="210"
              height="120"
              rx="6"
              fill="#F5F2EA"
              stroke="#1A1916"
              strokeWidth="1.5"
              initial={reduced ? false : { pathLength: 0 }}
              animate={reduced || inView ? { pathLength: 1 } : { pathLength: 0 }}
              transition={drawTransition(0)}
            />
            <text
              x="32"
              y="76"
              fill="#5E5C52"
              fontFamily="Geist Variable, Hanken Grotesk, sans-serif"
              fontSize="12"
              letterSpacing="1"
            >
              CLIENT
            </text>
            <text
              x="32"
              y="108"
              fill="#1A1916"
              fontFamily="Geist Variable, Hanken Grotesk, sans-serif"
              fontSize="14"
              fontWeight="500"
            >
              React frontend
            </text>

            {/* Arrow 1 */}
            <motion.line
              x1="226"
              y1="104"
              x2="298"
              y2="104"
              stroke="#1A1916"
              strokeWidth="1.5"
              markerEnd="url(#editorial-arrow-v2)"
              initial={reduced ? false : { pathLength: 0 }}
              animate={reduced || inView ? { pathLength: 1 } : { pathLength: 0 }}
              transition={drawTransition(0.12)}
            />

            {/* Express REST API (sand) */}
            <motion.rect
              x="302"
              y="24"
              width="250"
              height="160"
              rx="6"
              fill="#E9E3D4"
              stroke="#1A1916"
              strokeWidth="1.5"
              initial={reduced ? false : { pathLength: 0 }}
              animate={reduced || inView ? { pathLength: 1 } : { pathLength: 0 }}
              transition={drawTransition(0.18)}
            />
            <text
              x="318"
              y="54"
              fill="#5E5C52"
              fontFamily="Geist Variable, Hanken Grotesk, sans-serif"
              fontSize="12"
              letterSpacing="1"
            >
              SERVER
            </text>
            <text
              x="318"
              y="84"
              fill="#1A1916"
              fontFamily="Geist Variable, Hanken Grotesk, sans-serif"
              fontSize="14"
              fontWeight="500"
            >
              Express REST API
            </text>

            {/* Auth layer box inside API (coral) */}
            <motion.rect
              x="318"
              y="108"
              width="218"
              height="56"
              rx="6"
              fill="#E8553A"
              stroke="#1A1916"
              strokeWidth="1.5"
              initial={reduced ? false : { pathLength: 0 }}
              animate={reduced || inView ? { pathLength: 1 } : { pathLength: 0 }}
              transition={drawTransition(0.24)}
            />
            <text
              x="334"
              y="141"
              fill="#1A1916"
              fontFamily="Geist Variable, Hanken Grotesk, sans-serif"
              fontSize="12"
              fontWeight="500"
              letterSpacing="0.8"
            >
              AUTH LAYER (RBAC)
            </text>

            {/* Arrow 2 */}
            <motion.line
              x1="552"
              y1="104"
              x2="624"
              y2="104"
              stroke="#1A1916"
              strokeWidth="1.5"
              markerEnd="url(#editorial-arrow-v2)"
              initial={reduced ? false : { pathLength: 0 }}
              animate={reduced || inView ? { pathLength: 1 } : { pathLength: 0 }}
              transition={drawTransition(0.3)}
            />

            {/* MySQL (paper) */}
            <motion.rect
              x="628"
              y="44"
              width="196"
              height="120"
              rx="6"
              fill="#F5F2EA"
              stroke="#1A1916"
              strokeWidth="1.5"
              initial={reduced ? false : { pathLength: 0 }}
              animate={reduced || inView ? { pathLength: 1 } : { pathLength: 0 }}
              transition={drawTransition(0.36)}
            />
            <text
              x="644"
              y="76"
              fill="#5E5C52"
              fontFamily="Geist Variable, Hanken Grotesk, sans-serif"
              fontSize="12"
              letterSpacing="1"
            >
              DATABASE
            </text>
            <text
              x="644"
              y="108"
              fill="#1A1916"
              fontFamily="Geist Variable, Hanken Grotesk, sans-serif"
              fontSize="14"
              fontWeight="500"
            >
              MySQL
            </text>
          </svg>
        </div>
      </figure>

      <ul className="m-0 p-0 list-none border-t border-rule">
        {notes.map((item) => (
          <li
            key={item.label}
            className="py-3 border-b border-rule flex flex-wrap items-baseline justify-between gap-2 label max-w-none"
          >
            <span>{item.label}</span>
            <PendingValue value={item.value} />
          </li>
        ))}
      </ul>
    </div>
  );
}
