import React from 'react';
import StatusChip from './StatusChip';

export function ScreenerHeader({ 
  title, 
  reviewedCount, 
  totalCount, 
  includedCount, 
  excludedCount, 
  flaggedCount, 
  currentStudy,
  onGoBack,
}) {
  return (
    <section className="bg-surface-bright px-container-padding py-4 border-b border-outline-variant/30 flex flex-col lg:flex-row lg:justify-between lg:items-center gap-4 shrink-0">
      
      {/* Title block with structural action triggers */}
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-3">
          <button
            onClick={onGoBack}
            className="inline-flex items-center gap-1 text-on-surface-variant hover:text-primary transition-colors text-xs font-semibold uppercase tracking-wider"
          >
            <span className="material-symbols-outlined text-[16px]">arrow_back</span>
            Back
          </button>
         
        </div>
        <h1 className="font-metadata text-xl text-on-surface font-black tracking-tight mt-1 truncate max-w-[400px]" title={title}>
          {title}
        </h1>
      </div>

      {/* Metrics Row */}
      <div className="flex flex-wrap items-center gap-6 sm:gap-8">
        <div>
          <span className="font-display-title text-2xl font-black text-on-surface">
            {reviewedCount}
            <span className="text-on-surface-variant/40 font-normal text-lg">/{totalCount}</span>
          </span>
          <p className="text-[10px] text-on-surface-variant/70 uppercase font-bold tracking-wider">Reviewed</p>
        </div>
        
        <div className="h-8 w-[1px] bg-outline-variant/30" />
        
        <div className="flex gap-4 sm:gap-6">
          <div className="text-center">
            <span className="text-sm text-secondary font-black">{includedCount}</span>
            <p className="text-[9px] font-bold text-on-surface-variant/60 uppercase tracking-wider">Included</p>
          </div>
          <div className="text-center">
            <span className="text-sm text-error font-black">{excludedCount}</span>
            <p className="text-[9px] font-bold text-on-surface-variant/60 uppercase tracking-wider">Excluded</p>
          </div>
          <div className="text-center">
            <span className="text-sm text-tertiary font-black">{flaggedCount}</span>
            <p className="text-[9px] font-bold text-on-surface-variant/60 uppercase tracking-wider">Flagged</p>
          </div>
        </div>

        <div className="h-8 w-[1px] bg-outline-variant/30" />

        {/* State Indicators */}
        <div className="flex flex-col items-start gap-0.5">
          <span className="text-[9px] text-outline uppercase tracking-wider font-bold">STATUS</span>
          {currentStudy ? <StatusChip status={currentStudy.status} /> : <span className="text-xs text-outline italic">Selected-None</span>}
        </div>
      </div>
    </section>
  );
}