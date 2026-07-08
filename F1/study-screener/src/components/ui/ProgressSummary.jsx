import React from 'react';
import StatusChip from './StatusChip';

/**
 * ProgressSummary handles the metrics bar display above the main viewing area.
 */
export function ProgressSummary({ reviewedCount, totalCount, includedCount, excludedCount, flaggedCount, currentStudy }) {
  return (
    <section className="bg-surface-bright px-container-padding py-6 border-b border-outline-variant/30 flex flex-col sm:flex-row sm:justify-between sm:items-end gap-4 shrink-0">
      <div>
        <h2 className="font-label-caps text-on-surface-variant text-[10px] tracking-widest font-bold mb-2">
          PROGRESS SUMMARY
        </h2>
        <div className="flex items-center gap-8">
          <div>
            <span className="font-display-title text-[32px] font-black text-on-surface">
              {reviewedCount}
              <span className="text-on-surface-variant/40 font-normal text-2xl">/{totalCount}</span>
            </span>
            <p className="font-metadata text-[11px] text-on-surface-variant opacity-60 uppercase font-semibold">
              Reviewed
            </p>
          </div>
          <div className="h-10 w-[1px] bg-outline-variant/50" />
          <div className="flex gap-6">
            <div className="text-center">
              <span className="font-metadata text-secondary text-[16px] font-extrabold">{includedCount}</span>
              <p className="text-[9px] font-label-caps font-bold opacity-60 uppercase tracking-wider">Included</p>
            </div>
            <div className="text-center">
              <span className="font-metadata text-error text-[16px] font-extrabold">{excludedCount}</span>
              <p className="text-[9px] font-label-caps font-bold opacity-60 uppercase tracking-wider">Excluded</p>
            </div>
            <div className="text-center">
              <span className="font-metadata text-tertiary text-[16px] font-extrabold">{flaggedCount}</span>
              <p className="text-[9px] font-label-caps font-bold opacity-60 uppercase tracking-wider">Flagged</p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col items-start sm:items-end gap-1">
        <span className="text-[10px] font-label-caps text-outline uppercase tracking-wider font-bold">
          CURRENT STUDY STATUS
        </span>
        {currentStudy ? (
          <StatusChip status={currentStudy.status} />
        ) : (
          <span className="text-xs text-outline italic">No study selected</span>
        )}
      </div>
    </section>
  );
}
