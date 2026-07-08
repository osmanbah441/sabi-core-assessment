import React from 'react';
import ProgressIndicator from './ProgressIndicator';
import ElevatedButton from './ElevatedButton';

/**
 * AvailableBatchCard displays a summary of a study batch on the HomeScreen dashboard.
 * Shows the priority level, completion counts, a progress bar, and a navigation button.
 *
 * @param {Object} props
 * @param {import('../../repository/StudyRepository').StudyBatch} props.batch - The study batch details.
 * @param {() => void} props.onSelect - Triggered when clicking to enter this batch.
 */
export default function AvailableBatchCard({ batch, onSelect }) {
  const { title, isPriority, studies } = batch;
  
  // Calculate statistics
  const totalStudies = studies.length;
  const reviewedCount = studies.filter(s => s.status !== 'undecided').length;
  const progressPercent = totalStudies > 0 ? Math.round((reviewedCount / totalStudies) * 100) : 0;
  
  return (
    <div className={`tonal-layer-1 rounded-xl p-6 flex flex-col justify-between transition-all duration-300 hover:shadow-md ${
      isPriority ? 'border-l-4 border-l-primary active-batch-shadow' : 'border border-outline-variant/30 shadow-sm'
    }`}>
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <h4 className="font-metadata text-lg text-on-surface font-bold truncate pr-2" title={title}>
            {title}
          </h4>
          {isPriority && (
            <span className="bg-primary/10 text-primary px-2 py-0.5 rounded text-[10px] font-bold uppercase shrink-0 tracking-wider">
              Priority
            </span>
          )}
        </div>
        
        <div className="flex flex-wrap items-center gap-3 text-on-surface-variant font-body-sm text-xs mb-6 opacity-80">
          <span className="flex items-center gap-1">
            <span className="material-symbols-outlined text-[16px]">description</span>
            <span>{totalStudies} total</span>
          </span>
          <span className="h-3 w-[1px] bg-outline-variant/40"></span>
          <span className="flex items-center gap-1">
            <span className="material-symbols-outlined text-[16px] text-secondary">check_circle</span>
            <span>{reviewedCount} reviewed</span>
          </span>
        </div>
        
        <div className="mb-6">
          <div className="flex justify-between items-end mb-1.5">
            <span className="font-label-caps text-outline uppercase text-[10px] tracking-wider">Progress</span>
            <span className="font-metadata text-sm text-on-surface font-bold">{progressPercent}%</span>
          </div>
          <ProgressIndicator
            value={reviewedCount}
            max={totalStudies}
            variant={progressPercent === 100 ? 'success' : 'primary'}
            height="h-1.5"
          />
        </div>
      </div>
      
      <ElevatedButton
        onClick={onSelect}
        variant={progressPercent === 100 ? 'neutral' : 'primary'}
        icon="play_arrow"
        className="w-full justify-center mt-auto"
      >
        {progressPercent === 100 ? 'Review Decisions' : 'Start Screening'}
      </ElevatedButton>
    </div>
  );
}
