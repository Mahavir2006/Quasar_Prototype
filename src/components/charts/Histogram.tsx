'use client';

import { useMemo } from 'react';
import { motion } from 'motion/react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { histogram, max } from 'd3-array';
import { scaleLinear } from 'd3-scale';

interface HistogramProps {
  data: number[];
  bins?: number;
  width?: number;
  height?: number;
  color?: string;
  className?: string;
  showAxis?: boolean;
  xLabel?: string;
  yLabel?: string;
  onBarClick?: (bin: { x0: number; x1: number; length: number }) => void;
}

export function Histogram({
  data,
  bins = 20,
  width = 400,
  height = 200,
  color = 'var(--color-ember-500)',
  className,
  showAxis = true,
  xLabel,
  yLabel,
  onBarClick,
}: HistogramProps) {
  const margin = { top: 20, right: 20, bottom: 40, left: 50 };
  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  const histogramGenerator = histogram()
    .domain([0, max(data) || 1])
    .thresholds(bins)
    .value((d: number) => d);

  const binsData = useMemo(() => histogramGenerator(data), [data, bins]);
  const maxCount = max(binsData, d => d.length) || 1;

  const xScale = scaleLinear()
    .domain([0, max(data) || 1])
    .range([0, innerWidth]);

  const yScale = scaleLinear()
    .domain([0, maxCount])
    .range([innerHeight, 0]);

  const barWidth = innerWidth / binsData.length - 1;

  return (
    <div className={twMerge(clsx(className))}>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Histogram">
        <g transform={`translate(${margin.left},${margin.top})`}>
          {showAxis && (
            <>
              <line x1={0} y1={innerHeight} x2={innerWidth} y2={innerHeight} stroke="var(--color-line)" strokeWidth={0.5} />
              <line x1={0} y1={0} x2={0} y2={innerHeight} stroke="var(--color-line)" strokeWidth={0.5} />
            </>
          )}

          {binsData.map((bin, i) => {
            const x0 = bin.x0 ?? 0;
            const x1 = bin.x1 ?? 0;
            const x = xScale(x0);
            const barHeight = innerHeight - yScale(bin.length);
            const y = yScale(bin.length);

            return (
              <motion.rect
                key={i}
                x={x}
                y={y}
                width={barWidth}
                height={barHeight}
                fill={color}
                rx={1}
                onClick={() => onBarClick?.({ x0, x1, length: bin.length })}
                onMouseEnter={e => e.currentTarget.style.filter = 'brightness(1.2)'}
                onMouseLeave={e => e.currentTarget.style.filter = 'none'}
                initial={{ height: 0, y: innerHeight }}
                animate={{ height: barHeight, y }}
                transition={{ duration: 0.5, delay: i * 0.03, ease: [0.22, 1, 0.36, 1] }}
                style={{ cursor: onBarClick ? 'pointer' : 'default' }}
              >
                <title>{x0.toFixed(1)} - {x1.toFixed(1)}: {bin.length} items</title>
              </motion.rect>
            );
          })}

          {showAxis && (
            <>
              {xLabel && (
                <text x={innerWidth / 2} y={innerHeight + 35} textAnchor="middle" className="font-sans text-[11px] ink-3">
                  {xLabel}
                </text>
              )}
              {yLabel && (
                <text x={-innerHeight / 2} y={-35} textAnchor="middle" transform="rotate(-90)" className="font-sans text-[11px] ink-3">
                  {yLabel}
                </text>
              )}
            </>
          )}
        </g>
      </svg>
    </div>
  );
}

export interface HistogramBinProps {
  bin: { x0: number; x1: number; length: number };
  index: number;
  total: number;
  maxCount: number;
  color: string;
  height: number;
  onClick?: () => void;
}

export function HistogramBin({ bin, index, total, maxCount, color, height, onClick }: HistogramBinProps) {
  const barHeight = maxCount > 0 ? (bin.length / maxCount) * height : 0;
  const width = (100 / total) - 1;

  return (
    <motion.div
      style={{
        width: `${width}%`,
        height: barHeight,
        backgroundColor: color,
        borderRadius: '2px 2px 0 0',
        cursor: onClick ? 'pointer' : 'default',
      }}
      onClick={onClick}
      initial={{ height: 0 }}
      animate={{ height: barHeight }}
      transition={{ duration: 0.5, delay: index * 0.03, ease: [0.22, 1, 0.36, 1] }}
      title={`${bin.x0.toFixed(1)} - ${bin.x1.toFixed(1)}: ${bin.length}`}
    />
  );
}