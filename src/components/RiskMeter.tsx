import type { RiskLevel } from '../lib/emailChecker';

interface RiskMeterProps {
  score: number;
  level: RiskLevel;
}

export function RiskMeter({ score, level }: RiskMeterProps) {
  const clamped = Math.max(0, Math.min(100, score));

  const barColor =
    level === 'Low'
      ? 'bg-emerald-600'
      : level === 'Medium'
      ? 'bg-amber-600'
      : 'bg-red-600';

  const textColor =
    level === 'Low'
      ? 'text-emerald-800'
      : level === 'Medium'
      ? 'text-amber-800'
      : 'text-red-800';

  return (
    <div>
      <div className="flex items-baseline justify-between gap-4 mb-2">
        <span className="text-sm font-medium text-slate-700">Estimated risk score</span>
        <div className="flex items-baseline gap-2">
          <span className={`font-mono text-2xl font-semibold tabular-nums ${textColor}`}>
            {clamped}
          </span>
          <span className="text-xs text-slate-500 font-mono tabular-nums">/ 100</span>
          <span className={`text-sm font-semibold ${textColor}`} aria-live="polite">
            {level} risk
          </span>
        </div>
      </div>

      <div
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`Risk score ${clamped} out of 100, ${level} risk`}
        className="w-full h-3 bg-slate-200 rounded-full overflow-hidden"
      >
        <div
          className={`h-full rounded-full transition-all duration-300 ${barColor}`}
          style={{ width: `${Math.max(4, clamped)}%` }}
        />
      </div>

      <div className="flex justify-between mt-1.5 text-[11px] text-slate-500 tabular-nums">
        <span>0 · Low (0–29)</span>
        <span>Medium (30–59)</span>
        <span>High (60–100) · 100</span>
      </div>
    </div>
  );
}
