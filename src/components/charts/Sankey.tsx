'use client';

import { useMemo, useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import { sankey, sankeyLinkHorizontal } from 'd3-sankey';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface SankeyNode {
  id: string;
  name: string;
  color?: string;
}

interface SankeyLink {
  source: string | SankeyNode;
  target: string | SankeyNode;
  value: number;
  color?: string;
}

interface SankeyProps {
  nodes: SankeyNode[];
  links: SankeyLink[];
  width?: number;
  height?: number;
  className?: string;
  nodeWidth?: number;
  nodePadding?: number;
  onNodeClick?: (node: SankeyNode) => void;
  onLinkClick?: (link: SankeyLink) => void;
}

interface SankeyNodeWithPosition extends SankeyNode {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
  depth: number;
  layer: number;
  index: number;
}

interface SankeyLinkWithPosition extends SankeyLink {
  source: SankeyNodeWithPosition;
  target: SankeyNodeWithPosition;
  y0: number;
  y1: number;
  x0: number;
  x1: number;
  width: number;
}

export function Sankey({
  nodes,
  links,
  width = 600,
  height = 400,
  className,
  nodeWidth = 24,
  nodePadding = 16,
  onNodeClick,
  onLinkClick,
}: SankeyProps) {
  const svgRef = useRef<SVGSVGElement>(null);

  const { sankeyNodes, sankeyLinks } = useMemo(() => {
    const sankeyGenerator = sankey<SankeyNode, SankeyLink>()
      .nodeId(d => d.id)
      .nodeWidth(nodeWidth)
      .nodePadding(nodePadding)
      .extent([[0, 0], [width, height]]);

    const { nodes: layoutNodes, links: layoutLinks } = sankeyGenerator({
      nodes: nodes.map((n, i) => ({ ...n, index: i })),
      links: links.map(l => ({ ...l })),
    });

    return {
      sankeyNodes: layoutNodes as SankeyNodeWithPosition[],
      sankeyLinks: layoutLinks as SankeyLinkWithPosition[],
    };
  }, [nodes, links, width, height, nodeWidth, nodePadding]);

  const linkPath = sankeyLinkHorizontal<SankeyNodeWithPosition, SankeyLinkWithPosition>();

  return (
    <div className={twMerge(clsx('flex items-center justify-center', className))}>
      <svg
        ref={svgRef}
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label="Sankey diagram"
      >
        <defs>
          {sankeyLinks.map((link, i) => {
            const sourceColor = link.source.color || 'var(--color-ember-500)';
            const targetColor = link.target.color || 'var(--color-info)';
            return (
              <linearGradient key={i} id={`link-gradient-${i}`} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor={sourceColor} stopOpacity="0.6" />
                <stop offset="100%" stopColor={targetColor} stopOpacity="0.6" />
              </linearGradient>
            );
          })}
        </defs>

        <g>
          {sankeyLinks.map((link, i) => (
            <motion.path
              key={i}
              d={linkPath(link) ?? ''}
              fill="none"
              stroke={`url(#link-gradient-${i})`}
              strokeWidth={Math.max(1, link.width)}
              style={{ cursor: onLinkClick ? 'pointer' : 'default' }}
              onClick={() => onLinkClick?.(link)}
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              initial={{ opacity: 0, pathLength: 0 } as any}
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              animate={{ opacity: 0.6, pathLength: 1 } as any}
              transition={{ duration: 1, delay: 0.2 + i * 0.02, ease: [0.22, 1, 0.36, 1] }}
            >
              <title>{link.source.name} → {link.target.name}: {link.value}</title>
            </motion.path>
          ))}
        </g>

        <g>
          {sankeyNodes.map((node, i) => (
            <g
              key={node.id}
              style={{ cursor: onNodeClick ? 'pointer' : 'default' }}
              onClick={() => onNodeClick?.(node)}
            >
              <motion.rect
                x={node.x0}
                y={node.y0}
                width={node.x1 - node.x0}
                height={node.y1 - node.y0}
                fill={node.color || 'var(--color-ember-500)'}
                rx={2}
                initial={{ opacity: 0, x: node.x0 - 20 }}
                animate={{ opacity: 1, x: node.x0 }}
                transition={{ duration: 0.5, delay: 0.1 + i * 0.05, ease: [0.22, 1, 0.36, 1] }}
              >
                <title>{node.name}</title>
              </motion.rect>
              <motion.text
                x={node.x0 < width / 2 ? node.x1 + 8 : node.x0 - 8}
                y={node.y0 + (node.y1 - node.y0) / 2}
                textAnchor={node.x0 < width / 2 ? 'start' : 'end'}
                dominantBaseline="middle"
                className="font-sans text-[12px] ink-1"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 + i * 0.05 }}
              >
                {node.name}
              </motion.text>
            </g>
          ))}
        </g>
      </svg>
    </div>
  );
}

export interface SankeyLegendProps {
  nodes: SankeyNode[];
  className?: string;
}

export function SankeyLegend({ nodes, className }: SankeyLegendProps) {
  return (
    <div className={twMerge(clsx('flex flex-wrap gap-4', className))}>
      {nodes.map(node => (
        <div key={node.id} className="flex items-center gap-2">
          <div
            className="w-3 h-3 rounded"
            style={{ backgroundColor: node.color || 'var(--color-ember-500)' }}
          />
          <span className="font-sans text-sm ink-2">{node.name}</span>
        </div>
      ))}
    </div>
  );
}