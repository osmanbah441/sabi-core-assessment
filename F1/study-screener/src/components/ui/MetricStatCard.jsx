import React from 'react';

/**
 * Individual statistic block for the completion screen dashboard.
 */
export default function MetricStatCard({ icon, label, count, percentage, colorClass }) {
  return (
    <div className="bg-surface-bright border border-outline-variant/30 p-5 rounded-2xl flex flex-col items-center gap-1 group transition-all duration-200 hover:bg-white hover:shadow-lg">
      <div className={`flex items-center gap-1.5 font-bold ${colorClass}`}>
        <span className="material-symbols-outlined text-[18px]" style={{ fontVariationSettings: "'FILL' 1" }}>
          {icon}
        </span>
        <span className="font-label-caps text-[10px] tracking-wider">{label}</span>
      </div>
      <div className={`text-4xl font-extrabold mt-1 ${colorClass}`}>{count}</div>
      <div className="text-[10px] font-metadata text-on-surface-variant opacity-60 font-semibold">
        {percentage}% of batch
      </div>
    </div>
  );
}