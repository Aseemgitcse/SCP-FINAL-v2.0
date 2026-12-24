import React, { useState } from 'react';

export const Sparkline: React.FC<{ values: number[]; color?: string }> = ({
  values,
  color = '#E05A2B',
}) => {
  if (!values.length) return null;
  const max = Math.max(...values);
  const min = Math.min(...values);
  const range = max - min || 1;
  const w = 92;
  const h = 28;
  const points = values
    .map((v, i) => {
      const x = (i / Math.max(1, values.length - 1)) * w;
      const y = h - ((v - min) / range) * (h - 6) - 3;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="overflow-visible shrink-0" aria-hidden="true">
      <polyline
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />
    </svg>
  );
};

export const WeeklyTrendsChart: React.FC<{
  data: { day: string; views: number; enquiries: number }[];
}> = ({ data }) => {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const maxVal = Math.max(...data.map((d) => d.views), 10);
  const width = 560;
  const height = 210;
  const padX = 36;
  const padY = 20;
  const plotW = width - padX * 2;
  const plotH = height - padY * 2;

  const getCoord = (val: number, idx: number) => {
    const x = padX + (idx / Math.max(1, data.length - 1)) * plotW;
    const y = padY + plotH - (val / maxVal) * plotH;
    return { x, y };
  };

  const viewPoints = data.map((d, i) => getCoord(d.views, i));
  const enqPoints = data.map((d, i) => getCoord(d.enquiries * 4, i));

  const viewPath = viewPoints.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const enqPath = enqPoints.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const areaPath = `${viewPath} L ${viewPoints[viewPoints.length - 1].x} ${padY + plotH} L ${viewPoints[0].x} ${padY + plotH} Z`;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs text-slate-600">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#E05A2B]" />
            Profile Views
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#0F766E]" />
            Customer Enquiries (scaled)
          </span>
        </div>
        {hoverIdx !== null && data[hoverIdx] && (
          <span className="font-mono font-semibold text-slate-900 tabular-nums">
            {data[hoverIdx].day}: {data[hoverIdx].views} views · {data[hoverIdx].enquiries} enquiries
          </span>
        )}
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-52 overflow-visible">
        {[0, 0.25, 0.5, 0.75, 1].map((step) => {
          const y = padY + plotH - step * plotH;
          const label = Math.round(maxVal * step);
          return (
            <g key={step}>
              <line x1={padX} y1={y} x2={width - padX} y2={y} stroke="#E2E8F0" strokeDasharray="3 3" />
              <text x={padX - 8} y={y + 4} textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
                {label}
              </text>
            </g>
          );
        })}

        <path d={areaPath} fill="#E05A2B" fillOpacity="0.08" />
        <path d={viewPath} fill="none" stroke="#E05A2B" strokeWidth="2.5" strokeLinecap="round" />
        <path d={enqPath} fill="none" stroke="#0F766E" strokeWidth="2" strokeLinecap="round" />

        {data.map((d, idx) => {
          const vp = viewPoints[idx];
          const ep = enqPoints[idx];
          return (
            <g
              key={d.day}
              onMouseEnter={() => setHoverIdx(idx)}
              onMouseLeave={() => setHoverIdx(null)}
              className="cursor-pointer"
            >
              <rect
                x={vp.x - 24}
                y={padY}
                width={48}
                height={plotH + 20}
                fill="transparent"
              />
              <circle
                cx={vp.x}
                cy={vp.y}
                r={hoverIdx === idx ? 5 : 3.5}
                fill="#E05A2B"
                stroke="#fff"
                strokeWidth="1.5"
              />
              <circle
                cx={ep.x}
                cy={ep.y}
                r={hoverIdx === idx ? 4.5 : 3}
                fill="#0F766E"
                stroke="#fff"
                strokeWidth="1.5"
              />
              <text
                x={vp.x}
                y={height - 2}
                textAnchor="middle"
                className={`text-[11px] font-medium ${
                  hoverIdx === idx ? 'fill-slate-900 font-semibold' : 'fill-slate-500'
                }`}
              >
                {d.day}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

export const PeakHoursBarChart: React.FC<{
  data: { hour: string; visits: number }[];
}> = ({ data }) => {
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const maxVal = Math.max(...data.map((d) => d.visits), 10);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs text-slate-500">
        <span>Peak shopping windows: 9–11 AM & 5–8 PM</span>
        {activeIdx !== null && data[activeIdx] && (
          <span className="font-mono font-semibold text-slate-900 tabular-nums">
            {data[activeIdx].hour}: {data[activeIdx].visits} visits
          </span>
        )}
      </div>
      <div className="h-48 flex items-end justify-between gap-2 pt-4 pb-1 px-1">
        {data.map((item, idx) => {
          const pct = Math.max(8, Math.round((item.visits / maxVal) * 100));
          const isPeak = item.visits >= maxVal * 0.72;
          return (
            <div
              key={item.hour}
              onMouseEnter={() => setActiveIdx(idx)}
              onMouseLeave={() => setActiveIdx(null)}
              className="flex-1 flex flex-col items-center gap-2 h-full justify-end group cursor-pointer"
            >
              <span className="text-[10px] font-mono text-slate-500 tabular-nums opacity-0 group-hover:opacity-100 transition-opacity">
                {item.visits}
              </span>
              <div className="w-full max-w-[36px] flex-1 flex items-end">
                <div
                  style={{ height: `${pct}%` }}
                  className={`w-full rounded-t-md transition-colors ${
                    activeIdx === idx
                      ? 'bg-[#0F172A]'
                      : isPeak
                        ? 'bg-[#E05A2B]'
                        : 'bg-slate-300'
                  }`}
                />
              </div>
              <span className="text-[11px] font-medium text-slate-600 whitespace-nowrap">
                {item.hour}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const LocalityDonutChart: React.FC<{
  data: { locality: string; count: number; percentage: number; color: string }[];
}> = ({ data }) => {
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  let offsetAcc = 0;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <div className="relative w-40 h-40 shrink-0">
        <svg viewBox="0 0 144 144" className="w-full h-full -rotate-90">
          {data.map((item) => {
            const dash = (item.percentage / 100) * circumference;
            const gap = circumference - dash;
            const currentOffset = offsetAcc;
            offsetAcc += dash;
            return (
              <circle
                key={item.locality}
                cx="72"
                cy="72"
                r={radius}
                fill="none"
                stroke={item.color}
                strokeWidth="18"
                strokeDasharray={`${dash} ${gap}`}
                strokeDashoffset={-currentOffset}
              />
            );
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
          <span className="font-display text-lg font-bold text-slate-900 tabular-nums">
            {data[0]?.percentage || 0}%
          </span>
          <span className="text-[11px] text-slate-500 max-w-[72px] truncate">
            {data[0]?.locality || 'Local'}
          </span>
        </div>
      </div>

      <div className="flex-1 w-full space-y-2.5">
        {data.map((item) => (
          <div key={item.locality} className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2.5">
              <span
                className="w-3 h-3 rounded-sm shrink-0"
                style={{ backgroundColor: item.color }}
              />
              <span className="font-medium text-slate-800">{item.locality}</span>
            </div>
            <span className="font-mono text-xs font-semibold text-slate-900 tabular-nums">
              {item.percentage}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
