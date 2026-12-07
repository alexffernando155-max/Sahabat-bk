import React from 'react';
import { RIASEC_PROFILES, type RiasecCode } from '../domain/riasec';

interface RiasecRadarChartProps {
  scores: Record<RiasecCode, number>;
}

const CODES: RiasecCode[] = ['R', 'I', 'A', 'S', 'E', 'C'];

export const RiasecRadarChart: React.FC<RiasecRadarChartProps> = ({ scores }) => {
  const size = 280;
  const center = size / 2;
  const maxRadius = 96;

  const getPoint = (index: number, percentage: number) => {
    const angle = (Math.PI / 3) * index - Math.PI / 2;
    const r = (Math.max(8, percentage) / 100) * maxRadius;
    return {
      x: center + r * Math.cos(angle),
      y: center + r * Math.sin(angle),
    };
  };

  const getLabelPoint = (index: number) => {
    const angle = (Math.PI / 3) * index - Math.PI / 2;
    const r = maxRadius + 24;
    return {
      x: center + r * Math.cos(angle),
      y: center + r * Math.sin(angle),
    };
  };

  const rings = [25, 50, 75, 100];
  const polygonPoints = CODES.map((code, i) => {
    const pt = getPoint(i, scores[code]);
    return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
  }).join(' ');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
      <div className="lg:col-span-5 flex justify-center">
        <svg
          viewBox={`0 0 ${size} ${size}`}
          className="w-full max-w-[280px] h-auto"
          role="img"
          aria-label="Diagram profil enam kategori minat RIASEC"
        >
          {rings.map((ring) => {
            const pts = CODES.map((_, i) => {
              const p = getPoint(i, ring);
              return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
            }).join(' ');
            return (
              <polygon
                key={ring}
                points={pts}
                fill="none"
                stroke="#e2e8f0"
                strokeWidth="1"
              />
            );
          })}

          {CODES.map((_, i) => {
            const outer = getPoint(i, 100);
            return (
              <line
                key={i}
                x1={center}
                y1={center}
                x2={outer.x}
                y2={outer.y}
                stroke="#e2e8f0"
                strokeWidth="1"
              />
            );
          })}

          <polygon
            points={polygonPoints}
            fill="rgba(79, 70, 229, 0.18)"
            stroke="#2563eb"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />

          {CODES.map((code, i) => {
            const pt = getPoint(i, scores[code]);
            const labelPt = getLabelPoint(i);
            return (
              <g key={code}>
                <circle cx={pt.x} cy={pt.y} r="4.5" fill="#6d28d9" stroke="#ffffff" strokeWidth="1.5" />
                <text
                  x={labelPt.x}
                  y={labelPt.y}
                  textAnchor="middle"
                  dominantBaseline="central"
                  className="fill-slate-800 text-[12px] font-bold"
                >
                  {code} ({scores[code]}%)
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="lg:col-span-7 space-y-3">
        {CODES.map((code) => {
          const profile = RIASEC_PROFILES[code];
          const val = scores[code];
          return (
            <div key={code} className="space-y-1.5">
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-mono text-xs font-semibold text-blue-700 w-5">{code}</span>
                  <span className="font-semibold text-slate-900 truncate">{profile.name}</span>
                  <span className="text-slate-500 text-xs hidden sm:inline">
                    · {profile.indonesianLabel}
                  </span>
                </div>
                <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                  {val}%
                </span>
              </div>
              <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${Math.max(4, val)}%`,
                    background: `linear-gradient(90deg, #1d4ed8 0%, #7c3aed 100%)`,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
