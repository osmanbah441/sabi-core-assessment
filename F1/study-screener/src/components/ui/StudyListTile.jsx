import React from 'react';

/**
 * StudyListTile renders a single interactive study preview inside the sidebar.
 */
export const StudyListTile = React.forwardRef(({ study, isSelected, onClick }, ref) => {
  let statusIcon = null;

  if (study.status === 'include') {
    statusIcon = <span className="material-symbols-outlined text-secondary text-[16px]" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>;
  } else if (study.status === 'exclude') {
    statusIcon = <span className="material-symbols-outlined text-outline/50 text-[16px]">cancel</span>;
  } else if (study.status === 'flagged') {
    statusIcon = <span className="material-symbols-outlined text-tertiary text-[16px]">flag</span>;
  }

  return (
    <div
      ref={ref}
      onClick={onClick}
      className={`cursor-pointer p-4 transition-all duration-200 flex justify-between items-start gap-3 border-l-4 ${isSelected
          ? 'bg-surface-container border-l-primary active-batch-shadow'
          : 'border-l-transparent hover:bg-surface-container-low hover:translate-x-1'}`}
    >
      <div className="flex-1 min-w-0">
        <h4 className={`font-metadata text-xs font-bold leading-[1.3] truncate-2 mb-1 ${isSelected ? 'text-primary' : 'text-on-surface'}`}>
          {study.title}
        </h4>
        <p className="text-[10px] font-label-caps text-on-surface-variant/70 truncate">
          {study.authors} • {study.year}
        </p>
      </div>
      <div className="shrink-0 flex items-center h-5">
        {statusIcon}
      </div>
    </div>
  );
});
