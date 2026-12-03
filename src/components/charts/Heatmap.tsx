'use client';

import { useMemo } from 'react';
import { motion } from 'motion/react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { interpolateRgb } from 'd3-interpolate';
import { scaleLinear } from 'd3-scale';

interface HeatmapData {
  row: string;
  col: string;
  value: number;
  label?: string;
}

interface HeatmapProps {
  data: HeatmapData[];
  rows: string[];
  cols: string[];
  cellSize?: number;
  minValue?: number;
  maxValue?: number;
  colorScale?: [string, string];
  className?: string;
  onCellClick?: (datum: HeatmapData) => void;
  onCellHover?: (datum: HeatmapData | null) => void;
  showValues?: boolean;
  valueFormat?: (value: number) => string;
}

export function Heatmap({
  data,
  rows,
  cols,
  cellSize = 28,
  minValue,
  maxValue,
  colorScale = ['var(--color-bg-2)', 'var(--color-ember-500)'],
  className,
  onCellClick,
  onCellHover,
  showValues = false,
  valueFormat,
}: HeatmapProps) {
  const dataMap = useMemo(() => {
    const map = new Map<string, HeatmapData>();
    data.forEach(d => map.set(`${d.row}|${d.col}`, d));
    return map;
  }, [data]);

  const min = minValue ?? Math.min(...data.map(d => d.value));
  const max = maxValue ?? Math.max(...data.map(d => d.value));
  const colorInterpolator = interpolateRgb(colorScale[0], colorScale[1]);
  const colorScaleFn = scaleLinear<string>().domain([min, max]).range([colorScale[0], colorScale[1]]);

  const getColor = (value: number) => colorScaleFn(value);
  const getTextColor = (bgColor: string) => {
    const r = parseInt(bgColor.slice(1, 3), 16);
    const g = parseInt(bgColor.slice(3, 5), 16);
    const b = parseInt(bgColor.slice(5, 7), 16);
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance > 0.5 ? 'var(--color-bg-0)' : 'var(--color-ink-1)';
  };

  return (
    <div className={twMerge(clsx('overflow-auto', className))} role="img" aria-label="Heatmap">
      <table className="border-collapse" style={{ minWidth: cols.length * cellSize }}>
        <thead>
          <tr>
            <th className={`w-[${cellSize}px] p-2 text-left`} />
            {cols.map((col, i) => (
              <th
                key={i}
                className={`p-2 font-mono text-[11px] uppercase tracking-[0.08em] text-ink-3 text-center`}
                style={{ width: cellSize, minWidth: cellSize }}
              >
                <div className="rotate-[-45deg] inline-block transform-origin-top-left whitespace-nowrap">{col}</div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={rowIndex}>
              <th className={`p-2 font-sans text-sm text-ink-2 sticky left-0 bg-bg-1 z-10`} style={{ width: cellSize }}>
                {row}
              </th>
              {cols.map((col, colIndex) => {
                const datum = dataMap.get(`${row}|${col}`);
                const value = datum?.value ?? 0;
                const color = getColor(value);
                const textColor = getTextColor(color.replace('rgb(', '').replace(')', '').split(',').map((c: string, i: number) => i < 3 ? parseInt(c.trim(), 10).toString(16).padStart(2, '0') : '').join(''));

                return (
                  <motion.td
                    key={colIndex}
                    className="relative"
                    style={{
                      width: cellSize,
                      height: cellSize,
                      minWidth: cellSize,
                      backgroundColor: color,
                    }}
                    onClick={() => datum && onCellClick?.(datum)}
                    onMouseEnter={() => datum && onCellHover?.(datum)}
                    onMouseLeave={() => onCellHover?.(null)}
                    whileHover={{ scale: 1.1, zIndex: 10 }}
                    transition={{ duration: 0.15 }}
                    role="button"
                    tabIndex={onCellClick ? 0 : -1}
                    onKeyDown={e => datum && (e.key === 'Enter' || e.key === ' ') && onCellClick?.(datum)}
                  >
                    {showValues && (
                      <div
                        className="absolute inset-0 flex items-center justify-center font-mono tabular-nums text-[10px]"
                        style={{ color: textColor }}
                      >
                        {valueFormat ? valueFormat(value) : value.toFixed(0)}
                      </div>
                    )}
                    <title>{datum?.label || `${row} - ${col}: ${value}`}</title>
                  </motion.td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export interface HeatmapLegendProps {
  min: number;
  max: number;
  colorScale?: [string, string];
  className?: string;
  label?: string;
  format?: (value: number) => string;
}

export function HeatmapLegend({ min, max, colorScale = ['var(--color-bg-2)', 'var(--color-ember-500)'], className, label, format }: HeatmapLegendProps) {
  const colorInterpolator = interpolateRgb(colorScale[0], colorScale[1]);
  const stops = 20;

  return (
    <div className={twMerge(clsx('flex items-center gap-2', className))}>
      {label && <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-3">{label}</span>}
      <div className="flex-1 max-w-xs h-2 rounded-full relative overflow-hidden bg-bg-3">
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(90deg, ${colorScale[0]}, ${colorScale[1]})`,
          }}
        />
      </div>
      <div className="flex gap-4 text-[10px] font-mono text-ink-3">
        <span>{format ? format(min) : min.toFixed(1)}</span>
        <span>{format ? format(max) : max.toFixed(1)}</span>
      </div>
    </div>
  );
}