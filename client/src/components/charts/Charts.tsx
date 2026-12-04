import React, { useState } from 'react';
import { motion } from 'framer-motion';
import type { DistributionItem, TimeSeriesPoint } from '../../types';
import { formatNumber } from '../../utils/formatters';

interface ClicksAreaChartProps {
  data: TimeSeriesPoint[];
  height?: number;
}

export const ClicksAreaChart: React.FC<ClicksAreaChartProps> = ({ data, height = 240 }) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (!data.length) return null;

  const width = 680;
  const padLeft = 44;
  const padRight = 20;
  const padTop = 20;
  const padBottom = 34;

  const chartW = width - padLeft - padRight;
  const chartH = height - padTop - padBottom;

  const maxVal = Math.max(...data.map((d) => d.clicks), 10);
  const yMax = Math.ceil(maxVal * 1.15);

  const points = data.map((d, idx) => {
    const x =
      data.length === 1
        ? padLeft + chartW / 2
        : padLeft + (idx / (data.length - 1)) * chartW;
    const y = padTop + chartH - (d.clicks / yMax) * chartH;
    return { x, y, ...d };
  });

  const linePath = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');

  const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(
    padTop + chartH
  ).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padTop + chartH).toFixed(1)} Z`;

  const gridTicks = [0, 0.25, 0.5, 0.75, 1];

  return (
    <div className="relative w-full">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto overflow-visible"
        role="img"
        aria-label="Clicks over time chart"
      >
        <defs>
          <linearGradient id="paprikaAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#D76B36" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#D76B36" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {/* Horizontal grid lines */}
        {gridTicks.map((t) => {
          const y = padTop + chartH - t * chartH;
          const label = Math.round(t * yMax);
          return (
            <g key={t}>
              <line
                x1={padLeft}
                y1={y}
                x2={width - padRight}
                y2={y}
                stroke="#563729"
                strokeOpacity="0.1"
                strokeDasharray="4 4"
              />
              <text
                x={padLeft - 8}
                y={y + 4}
                textAnchor="end"
                className="fill-[#7D5B4B] text-[10px] font-medium"
              >
                {label >= 1000 ? `${(label / 1000).toFixed(1)}k` : label}
              </text>
            </g>
          );
        })}

        {/* Area */}
        <path d={areaPath} fill="url(#paprikaAreaGrad)" />

        {/* Line */}
        <path
          d={linePath}
          fill="none"
          stroke="#D76B36"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Points & X labels */}
        {points.map((p, idx) => {
          const isHovered = hoveredIdx === idx;
          return (
            <g
              key={p.date}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="cursor-pointer"
            >
              {isHovered && (
                <line
                  x1={p.x}
                  y1={padTop}
                  x2={p.x}
                  y2={padTop + chartH}
                  stroke="#D76B36"
                  strokeOpacity="0.35"
                  strokeWidth="1.5"
                />
              )}
              <circle
                cx={p.x}
                cy={p.y}
                r={isHovered ? 6 : 4}
                fill={isHovered ? '#D76B36' : '#FFF8E8'}
                stroke="#D76B36"
                strokeWidth="2.5"
              />
              <circle cx={p.x} cy={p.y} r="18" fill="transparent" />
              <text
                x={p.x}
                y={height - 10}
                textAnchor="middle"
                className="fill-[#7D5B4B] text-[11px] font-medium"
              >
                {p.date}
              </text>
            </g>
          );
        })}
      </svg>

      {hoveredIdx !== null && points[hoveredIdx] && (
        <div
          className="pointer-events-none absolute top-2 right-3 rounded-xl bg-[#563729] text-[#FFF8E8] px-3 py-2 text-xs shadow-warm-md"
        >
          <p className="font-semibold">{points[hoveredIdx].date}</p>
          <p className="text-[#F0DFC2]">
            Clicks: <span className="font-bold text-[#FFF8E8]">{formatNumber(points[hoveredIdx].clicks)}</span>
          </p>
          <p className="text-[#F0DFC2]">
            Unique: <span className="font-bold text-[#FFF8E8]">{formatNumber(points[hoveredIdx].uniqueVisitors)}</span>
          </p>
        </div>
      )}
    </div>
  );
};

interface DistributionBarListProps {
  items: DistributionItem[];
  accentColor?: string;
}

export const DistributionBarList: React.FC<DistributionBarListProps> = ({
  items,
  accentColor = '#D76B36',
}) => {
  return (
    <div className="space-y-3.5">
      {items.map((item, idx) => (
        <div key={item.label} className="space-y-1.5">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium text-[#563729]">{item.label}</span>
            <span className="text-xs font-semibold text-[#7D5B4B]">
              {formatNumber(item.count)} ({item.percentage}%)
            </span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-[#FFF8E8] border border-[#563729]/10 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${item.percentage}%` }}
              transition={{ duration: 0.45, delay: idx * 0.05 }}
              className="h-full rounded-full"
              style={{ backgroundColor: accentColor }}
            />
          </div>
        </div>
      ))}
    </div>
  );
};

const DONUT_COLORS = ['#D76B36', '#563729', '#E6A063', '#B8957E'];

export const DonutChart: React.FC<{ items: DistributionItem[] }> = ({ items }) => {
  const total = items.reduce((s, i) => s + i.count, 0);
  if (total === 0) return null;

  const size = 148;
  const strokeWidth = 22;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="shrink-0">
        {items.map((item, idx) => {
          const pct = item.count / total;
          const dash = pct * circumference;
          const currentOffset = offset;
          offset += dash;
          return (
            <circle
              key={item.label}
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="transparent"
              stroke={DONUT_COLORS[idx % DONUT_COLORS.length]}
              strokeWidth={strokeWidth}
              strokeDasharray={`${dash} ${circumference - dash}`}
              strokeDashoffset={-currentOffset}
              transform={`rotate(-90 ${size / 2} ${size / 2})`}
            />
          );
        })}
      </svg>

      <div className="flex-1 w-full space-y-2.5">
        {items.map((item, idx) => (
          <div key={item.label} className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: DONUT_COLORS[idx % DONUT_COLORS.length] }}
              />
              <span className="font-medium text-[#563729]">{item.label}</span>
            </div>
            <span className="font-bold text-[#563729]">{item.percentage}%</span>
          </div>
        ))}
      </div>
    </div>
  );
};
