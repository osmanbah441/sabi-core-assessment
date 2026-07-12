import React from 'react';
import ProgressIndicator from './ProgressIndicator';
import ElevatedButton from './ElevatedButton';

export default function AvailableBatchCard({ batch, onSelect }) {
  const { title, isPriority, studies } = batch;
  
  const totalStudies = studies.length;
  const reviewedCount = studies.filter(s => s.status !== 'undecided').length;
  const progressPercent = totalStudies > 0 ? Math.round((reviewedCount / totalStudies) * 100) : 0;
  const isComplete = progressPercent === 100;
  
  return (
    <div className={`
      rounded-2xl p-6 flex flex-col justify-between 
      transition-all duration-300 ease-out border
      hover:-translate-y-1 hover:shadow-[0_12px_24px_-4px_rgba(0,0,0,0.08)]
      ${isPriority 
        ? 'bg-blue-50/50 border-blue-400 shadow-[0_4px_20px_-4px_rgba(59,130,246,0.15)] hover:border-blue-600' 
        : 'bg-white border-slate-100 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] hover:border-primary/20'
      }
    `}>
      <div>
        {/* Header Section */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <h4 className="font-metadata text-lg text-on-surface font-bold truncate pr-2" title={title}>
            {title}
          </h4>
          {isPriority && (
            <span className="bg-blue-500 text-white px-2 py-0.5 rounded text-[10px] font-bold uppercase shrink-0 tracking-wider">
              Priority
            </span>
          )}
        </div>
        
        {/* Stats Row */}
        <div className="flex flex-wrap items-center gap-3 text-on-surface-variant/70 font-body-sm text-xs mb-6">
          <span className="flex items-center gap-1">
            <span className="material-symbols-outlined text-[16px]">description</span>
            <span>{totalStudies} total</span>
          </span>
          <span className={`h-3 w-[1px] ${isPriority ? 'bg-blue-200' : 'bg-slate-200'}`}></span>
          <span className="flex items-center gap-1">
            <span className="material-symbols-outlined text-[16px] text-secondary">check_circle</span>
            <span>{reviewedCount} reviewed</span>
          </span>
        </div>
        
        {/* Progress Tracker */}
        <div className="mb-6">
          <div className="flex justify-between items-end mb-1.5">
            <span className="font-label-caps text-outline uppercase text-[10px] tracking-wider">Progress</span>
            <span className="font-metadata text-sm text-on-surface font-bold">{progressPercent}%</span>
          </div>
          <ProgressIndicator
            value={reviewedCount}
            max={totalStudies}
            variant={isComplete ? 'success' : 'primary'}
            height="h-1.5"
          />
        </div>
      </div>
      
      {/* Action Button */}
      <ElevatedButton
        onClick={onSelect}
        variant={isComplete ? 'neutral' : 'primary'}
        icon="play_arrow"
        className="w-full justify-center mt-auto"
      >
        {isComplete ? 'Review Decisions' : 'Start Screening'}
      </ElevatedButton>
    </div>
  );
}