import { useState } from 'react';
import { BAND_COLOR } from './bandColor.js';
import { versionStage } from '../../data/benchmarks.js';

/**
 * Every labelled board file under every version of the score: one column per version, known good on the left half
 * and known dirty on the right, each file a dot at its score. A dot's sideways place is a fixed jitter from its key, so
 * a file sits in the same place in every column. Pointing at a dot traces that file across the versions.
 */
const W = 960;
const H = 440;
const PAD = { l: 34, r: 8, t: 64, b: 18 };
const DOT = { good: BAND_COLOR.ready, dirty: BAND_COLOR.serious };

const hash = (s) => {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return ((h >>> 0) % 1000) / 1000;
};

const VersionDots = ({ versions, rows }) => {
  const [on, setOn] = useState(null);
  const col = (W - PAD.l - PAD.r) / versions.length;
  const half = col * 0.36;
  const y = (s) => PAD.t + (1 - s / 100) * (H - PAD.t - PAD.b);
  const x = (v, r) => PAD.l + col * v + col / 2 + (r.group === 'good' ? -1 : 1) * (col * 0.06 + hash(r.key) * half);
  const hot = on && rows.find((r) => r.key === on);
  // The page wraps the chart in its sideways scroll box.
  return (
    <div className="relative min-w-[44rem]">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="block w-full"
        role="img"
        aria-label={`Readiness score of ${rows.length} labelled datasets under each version from ${versions[0].version} to ${versions[versions.length - 1].version}, known good against known dirty`}
        onPointerLeave={() => setOn(null)}
      >
        {[0, 50, 70, 90, 100].map((s) => (
          <g key={s}>
            <line x1={PAD.l} x2={W - PAD.r} y1={y(s)} y2={y(s)} className={s === 70 || s === 90 ? 'stroke-ink-muted' : 'stroke-border'} strokeDasharray={s === 70 || s === 90 ? '3 4' : undefined} />
            <text x={PAD.l - 8} y={y(s) + 4} textAnchor="end" fontSize="11" className="fill-ink-muted">
              {s}
            </text>
          </g>
        ))}
        {versions.map((v, i) => (
          <g key={v.version}>
            {i > 0 && <line x1={PAD.l + col * i} x2={PAD.l + col * i} y1={PAD.t - 8} y2={H - PAD.b} className="stroke-border" />}
            <text x={PAD.l + col * i + col / 2} y={18} textAnchor="middle" fontSize="13" fontWeight="600" className="fill-ink">
              {v.version}
            </text>
            <text x={PAD.l + col * i + col / 2} y={34} textAnchor="middle" fontSize="11" className="fill-ink-muted">
              {versionStage(v)}
            </text>
            <text x={PAD.l + col * i + col / 2} y={51} textAnchor="middle" fontSize="12" fontWeight="600" className="fill-ink">
              {v.goodAboveDirtyPct.toFixed(1)}%
            </text>
          </g>
        ))}
        {rows.map((r) =>
          versions.map((v, i) =>
            r.history[i] == null ? null : (
              <circle
                key={`${r.key}-${i}`}
                cx={x(i, r)}
                cy={y(r.history[i])}
                r={3.2}
                className={DOT[r.group].fill}
                opacity={on && on !== r.key ? 0.18 : 0.78}
                onPointerEnter={() => setOn(r.key)}
              />
            ),
          ),
        )}
        {hot && (
          <g pointerEvents="none">
            <polyline
              points={versions
                .map((v, i) => (hot.history[i] == null ? null : `${x(i, hot)},${y(hot.history[i])}`))
                .filter(Boolean)
                .join(' ')}
              fill="none"
              strokeWidth="1.75"
              className={DOT[hot.group].stroke}
            />
            {versions.map((v, i) =>
              hot.history[i] == null ? null : (
                <circle key={i} cx={x(i, hot)} cy={y(hot.history[i])} r={5} strokeWidth="2" className={`${DOT[hot.group].fill} stroke-card`} />
              ),
            )}
          </g>
        )}
      </svg>
      <p className="mt-2 min-h-[1.5rem] text-body-sm text-ink-secondary" aria-live="polite">
        {hot ? (
          <>
            <span className="font-medium text-ink">{hot.name}</span>, known {hot.group}: {versions.map((v, i) => `${v.version} ${hot.history[i] ?? 'unread'}`).join(', ')}
          </>
        ) : (
          'Point at a dot to follow one dataset across the versions.'
        )}
      </p>
    </div>
  );
};

export default VersionDots;
