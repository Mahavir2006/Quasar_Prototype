'use client';

import { useMemo } from 'react';
import { scaleLinear, scaleBand } from 'd3-scale';
import { line, curveLinearClosed } from 'd3-shape';
import { motion } from 'motion/react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface RadarData {
  axis: string;
  value: number;
  max?: number;
}

interface RadarChartProps {
  data: RadarData[];
  referenceData?: RadarData[];
  width?: number;
  height?: number;
  className?: string;
  showGrid?: boolean;
  showLabels?: boolean;
  colors?: string[];
}

export function RadarChart({
  data,
  referenceData,
  width = 300,
  height = 300,
  className,
  showGrid = true,
  showLabels = true,
  colors = ['var(--color-ember-500)', 'var(--color-info)'],
}: RadarChartProps) {
  const centerX = width / 2;
  const centerY = height / 2;
  const radius = Math.min(width, height) / 2 - 40;

  const maxValue = useMemo(() => {
    const allData = [...data, ...(referenceData || [])];
    return Math.max(...allData.map(d => d.max || d.value), 100);
  }, [data, referenceData]);

  const angleScale = scaleBand<string>()
    .domain(data.map(d => d.axis))
    .range([0, 2 * Math.PI])
    .padding(0);

  const radiusScale = scaleLinear()
    .domain([0, maxValue])
    .range([0, radius]);

  const getCoordinates = (value: number, axis: string) => {
    const angle = (angleScale(axis) || 0) - Math.PI / 2;
    const r = radiusScale(value);
    return {
      x: centerX + r * Math.cos(angle),
      y: centerY + r * Math.sin(angle),
    };
  };

  const lineGen = line<{ x: number; y: number }>()
    .x(d => d.x)
    .y(d => d.y)
    .curve(curveLinearClosed);

  const pathData = useMemo(() => {
    return lineGen(
      data.map(d => getCoordinates(d.value, d.axis))
    ) || '';
  }, [data, angleScale, radiusScale, centerX, centerY]);

  const referencePathData = useMemo(() => {
    if (!referenceData) return '';
    return lineGen(
      referenceData.map(d => getCoordinates(d.value, d.axis))
    ) || '';
  }, [referenceData, angleScale, radiusScale, centerX, centerY]);

  const gridLevels = useMemo(() => [0.2, 0.4, 0.6, 0.8, 1.0], []);

  const gridPaths = gridLevels.map((level, idx) => {
    const points = data.map(d => getCoordinates(maxValue * level, d.axis));
    const d = lineGen(points) || '';
    return (
      <path
        key={`grid-${idx}`}
        d={d}
        stroke="var(--color-line)"
        strokeWidth={0.5}
        fill="none"
      />
    );
  });

  const axisLines = data.map((d, i) => {
    const coords = getCoordinates(radius + 5, d.axis);
    return (
      <line
        key={`axis-${i}`}
        x1={centerX}
        y1={centerY}
        x2={coords.x}
        y2={coords.y}
        stroke="var(--color-line)"
        strokeWidth={0.5}
      />
    );
  });

  const labels = showLabels ? data.map((d, i) => {
    const angle = (angleScale(d.axis) || 0) - Math.PI / 2;
    const labelRadius = radius + 28;
    const x = centerX + labelRadius * Math.cos(angle);
    const y = centerY + labelRadius * Math.sin(angle);
    return (
      <text
        key={`label-${i}`}
        x={x}
        y={y}
        textAnchor={Math.cos(angle) > 0.1 ? 'start' : Math.cos(angle) < -0.1 ? 'end' : 'middle'}
        dominantBaseline={Math.sin(angle) > 0 ? 'hanging' : 'auto'}
        className="font-sans text-[11px] ink-2"
      >
        {d.axis}
      </text>
    );
  }) : null;

  const dataPoints = data.map((d, i) => {
    const coords = getCoordinates(d.value, d.axis);
    return (
      <motion.circle
        key={`point-${i}`}
        cx={coords.x}
        cy={coords.y}
        r={4}
        fill={colors[0]}
        stroke="var(--color-bg-0)"
        strokeWidth={2}
        initial={{ r: 0, opacity: 0 }}
        animate={{ r: 4, opacity: 1 }}
        transition={{ duration: 0.3, delay: 0.5 + i * 0.1 }}
      />
    );
  });

  return (
    <div className={twMerge(clsx('flex items-center justify-center', className))}>
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        className="text-ink-3"
        role="img"
        aria-label="Radar chart"
      >
        {showGrid && (
          <g>
            {gridPaths}
            {axisLines}
          </g>
        )}

        {referencePathData && (
          <motion.path
            d={referencePathData}
            fill="var(--color-info)"
            fillOpacity={0.1}
            stroke="var(--color-info)"
            strokeWidth={1.5}
            strokeDasharray="4,4"
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            initial={{ opacity: 0, pathLength: 0 } as any}
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            animate={{ opacity: 1, pathLength: 1 } as any}
            transition={{ duration: 1.5, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
          />
        )}

        <motion.path
          d={pathData}
          fill={colors[0]}
          fillOpacity={0.15}
          stroke={colors[0]}
          strokeWidth={2}
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          initial={{ opacity: 0, pathLength: 0 } as any}
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          animate={{ opacity: 1, pathLength: 1 } as any}
          transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
        />

        {dataPoints}
        {labels}
      </svg>
    </div>
  );
}

export interface RadarAxisProps {
  label: string;
  value: number;
  max: number;
  color?: string;
}

export function RadarAxis({ label, value, max, color = 'var(--color-ember-500)' }: RadarAxisProps) {
  const percentage = Math.round((value / max) * 100);
  return (
    <div className="flex items-center gap-3">
      <div className="flex-1 h-2 bg-bg-3 rounded-full overflow-hidden">
        <motion.div
          className="h-full rounded-full"
          style={{ backgroundColor: color }}
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 1, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
      <div className="flex items-center gap-2 min-w-[120px]">
        <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-3">{label}</span>
        <span className="font-mono tabular-nums text-ink-1">{value}</span>
        <span className="font-mono text-[11px] text-ink-3">/{max}</span>
      </div>
    </div>
  );
}