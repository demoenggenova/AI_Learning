import React from 'react';

export const HorizontalBarList: React.FC<{
  items: { label: string; value: number; suffix?: string; color?: string }[];
  max?: number;
}> = ({ items, max }) => {
  const computedMax = max ?? Math.max(...items.map((i) => i.value), 1);
  return (
    <div className="space-y-3">
      {items.map((item) => {
        const pct = Math.min(100, Math.round((item.value / computedMax) * 100));
        return (
          <div key={item.label}>
            <div className="mb-1 flex items-center justify-between text-xs">
              <span className="font-medium text-slate-700 dark:text-slate-300 truncate pr-2">{item.label}</span>
              <span className="font-semibold text-slate-900 dark:text-white shrink-0">
                {item.value}
                {item.suffix ?? ''}
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${pct}%`,
                  backgroundColor: item.color ?? '#2563eb',
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const VerticalBarChart: React.FC<{
  data: { label: string; value: number; secondary?: number }[];
  primaryLabel?: string;
  secondaryLabel?: string;
  height?: number;
}> = ({ data, primaryLabel = 'Value', secondaryLabel, height = 170 }) => {
  const maxVal = Math.max(...data.map((d) => Math.max(d.value, d.secondary ?? 0)), 1);

  return (
    <div>
      <div className="flex items-end justify-between gap-2 pt-4" style={{ height }}>
        {data.map((item) => {
          const h1 = Math.max(8, Math.round((item.value / maxVal) * (height - 34)));
          const h2 = item.secondary !== undefined ? Math.max(6, Math.round((item.secondary / maxVal) * (height - 34))) : 0;
          return (
            <div key={item.label} className="flex flex-1 flex-col items-center gap-1.5 group">
              <div className="flex items-end gap-1 h-full">
                <div className="relative flex flex-col items-center">
                  <span className="mb-1 text-[10px] font-semibold text-slate-500 dark:text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity">
                    {item.value}
                  </span>
                  <div
                    className="w-4 sm:w-6 rounded-t-md bg-blue-600 hover:bg-blue-700 transition-all"
                    style={{ height: h1 }}
                    title={`${item.label} (${primaryLabel}): ${item.value}`}
                  />
                </div>
                {item.secondary !== undefined && (
                  <div className="relative flex flex-col items-center">
                    <span className="mb-1 text-[10px] font-semibold text-slate-500 dark:text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity">
                      {item.secondary}
                    </span>
                    <div
                      className="w-4 sm:w-6 rounded-t-md bg-emerald-500 hover:bg-emerald-600 transition-all"
                      style={{ height: h2 }}
                      title={`${item.label} (${secondaryLabel}): ${item.secondary}`}
                    />
                  </div>
                )}
              </div>
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate max-w-[60px]">
                {item.label}
              </span>
            </div>
          );
        })}
      </div>
      {secondaryLabel && (
        <div className="mt-3 flex items-center justify-center gap-4 text-xs text-slate-500 dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-blue-600" /> {primaryLabel}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" /> {secondaryLabel}
          </span>
        </div>
      )}
    </div>
  );
};

export const DonutChart: React.FC<{
  segments: { label: string; value: number; color: string }[];
  centerLabel?: string;
  centerValue?: string | number;
}> = ({ segments, centerLabel, centerValue }) => {
  const total = segments.reduce((acc, s) => acc + s.value, 0) || 1;
  let cumulative = 0;
  const radius = 52;
  const circumference = 2 * Math.PI * radius;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-5">
      <div className="relative h-36 w-36 shrink-0">
        <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90">
          {segments.map((seg) => {
            const dash = (seg.value / total) * circumference;
            const offset = -(cumulative / total) * circumference;
            cumulative += seg.value;
            return (
              <circle
                key={seg.label}
                cx="70"
                cy="70"
                r={radius}
                fill="transparent"
                stroke={seg.color}
                strokeWidth="18"
                strokeDasharray={`${dash} ${circumference}`}
                strokeDashoffset={offset}
              />
            );
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          {centerValue !== undefined && (
            <span className="text-lg font-bold text-slate-900 dark:text-white">{centerValue}</span>
          )}
          {centerLabel && <span className="text-[11px] text-slate-500 dark:text-slate-400">{centerLabel}</span>}
        </div>
      </div>
      <div className="grid grid-cols-1 gap-2 flex-1 w-full">
        {segments.map((seg) => (
          <div key={seg.label} className="flex items-center justify-between text-xs">
            <span className="inline-flex items-center gap-2 text-slate-700 dark:text-slate-300">
              <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: seg.color }} />
              {seg.label}
            </span>
            <span className="font-semibold text-slate-900 dark:text-white">
              {seg.value.toLocaleString()} ({Math.round((seg.value / total) * 100)}%)
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
