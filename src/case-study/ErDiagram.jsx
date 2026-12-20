import { Figure } from '../components';

import { useRef } from 'react';
import { motion, useInView } from 'motion/react';
import { DURATION, EASE, VIEWPORT, useMotionLevel } from '../lib/motion';

/**
 * Renders an inline SVG ER diagram with flat v2 fills, or the pending
 * frame when schema tables are empty.
 * Connector strokes draw in via pathLength over 900ms on entering view.
 */
export function ErDiagram({ schema, pendingCaption, caption }) {
  const ref = useRef(null);
  const inView = useInView(ref, VIEWPORT);
  const motionLevel = useMotionLevel();
  const reduced = motionLevel === 'none';

  const tables = schema?.tables || [];
  const relations = schema?.relations || [];

  if (tables.length === 0) {
    return (
      <Figure
        number="03"
        projectName="MySQL Schema"
        caption={pendingCaption}
      />
    );
  }

  const colWidth = 240;
  const colGap = 56;
  const rowGap = 44;
  const cols = 3;
  const headerHeight = 36;
  const lineHeight = 20;
  const padY = 12;

  // Compute each box's height based on its column count
  const rowCount = Math.ceil(tables.length / cols);
  const rowHeights = Array.from({ length: rowCount }, (_, r) => {
    const rowTables = tables.slice(r * cols, (r + 1) * cols);
    const maxCols = Math.max(
      1,
      ...rowTables.map((t) => (t.columns ? t.columns.length : 0))
    );
    return headerHeight + padY + maxCols * lineHeight + padY;
  });

  const rowY = [];
  let currentY = 20;
  for (let r = 0; r < rowCount; r += 1) {
    rowY.push(currentY);
    currentY += rowHeights[r] + rowGap;
  }

  const svgWidth = cols * colWidth + (cols - 1) * colGap + 40;
  const svgHeight = currentY - rowGap + 20;

  // Map table name to box center/edges for relations
  const boxMap = new Map();
  tables.forEach((table, idx) => {
    const c = idx % cols;
    const r = Math.floor(idx / cols);
    const x = 20 + c * (colWidth + colGap);
    const y = rowY[r];
    const h = rowHeights[r];
    boxMap.set(table.name, {
      x,
      y,
      w: colWidth,
      h,
      cx: x + colWidth / 2,
      cy: y + h / 2,
    });
  });

  return (
    <figure ref={ref} aria-label={caption || 'Entity-relationship schema'} className="m-0 text-left">
      <div className="rounded-[6px] border border-rule bg-paper p-4 md:p-6 overflow-x-auto">
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          className="w-full h-auto block min-w-[640px]"
          role="img"
          aria-label="Entity relationship diagram"
        >
          {/* Orthogonal / direct connectors behind table boxes */}
          {relations.map((rel, idx) => {
            const fromBox = boxMap.get(rel.from);
            const toBox = boxMap.get(rel.to);
            const x1 = rel.x1 ?? fromBox?.cx ?? 0;
            const y1 = rel.y1 ?? fromBox?.cy ?? 0;
            const x2 = rel.x2 ?? toBox?.cx ?? 0;
            const y2 = rel.y2 ?? toBox?.cy ?? 0;
            return (
              <g key={`${rel.from || idx}-${rel.to || idx}-${idx}`}>
                <motion.line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke="#1A1916"
                  strokeWidth="1.5"
                  initial={reduced ? false : { pathLength: 0 }}
                  animate={reduced || inView ? { pathLength: 1 } : { pathLength: 0 }}
                  transition={
                    reduced
                      ? { duration: 0 }
                      : { duration: DURATION.slow, delay: idx * 0.05, ease: EASE }
                  }
                />
              </g>
            );
          })}

          {tables.map((table, idx) => {
            const pos = boxMap.get(table.name);
            const isCore = idx === 0 || idx === 3;
            const fill = isCore ? '#E9E3D4' : '#F5F2EA';
            const columns = table.columns || [];
            return (
              <g key={table.name}>
                <rect
                  x={pos.x}
                  y={pos.y}
                  width={pos.w}
                  height={pos.h}
                  rx="6"
                  fill={fill}
                  stroke="#1A1916"
                  strokeWidth="1.5"
                />
                <text
                  x={pos.x + 14}
                  y={pos.y + 23}
                  fill="#1A1916"
                  fontFamily="Geist Variable, Hanken Grotesk, sans-serif"
                  fontSize="12"
                  fontWeight="600"
                  letterSpacing="0.08em"
                >
                  {table.name.toUpperCase()}
                </text>
                <line
                  x1={pos.x}
                  y1={pos.y + headerHeight}
                  x2={pos.x + pos.w}
                  y2={pos.y + headerHeight}
                  stroke="#1A1916"
                  strokeWidth="1"
                />
                {columns.map((col, colIdx) => (
                  <text
                    key={col}
                    x={pos.x + 14}
                    y={pos.y + headerHeight + padY + 11 + colIdx * lineHeight}
                    fill="#1A1916"
                    fontFamily="Hanken Grotesk, sans-serif"
                    fontSize="13"
                  >
                    {col}
                  </text>
                ))}
              </g>
            );
          })}
        </svg>
      </div>
    </figure>
  );
}
