import React from 'react';

/**
 * Pill-shaped chip showing the screening status of a study.
 * Uses low-saturation backgrounds with higher-contrast text for premium legibility.
 *
 * @param {Object} props
 * @param {'include' | 'exclude' | 'flagged' | 'undecided' | 'new'} props.status - Screening status value.
 * @param {string} [props.className] - Additional Tailwind classes.
 */
export default function StatusChip({ status, className = '' }) {
  const normalizedStatus = (status || 'undecided').toLowerCase();
  
  let chipClasses = "";
  let label = "";
  let iconName = "";

  switch (normalizedStatus) {
    case 'include':
    case 'included':
      chipClasses = "bg-secondary-container/30 text-on-secondary-container border-on-secondary-container/20";
      label = "INCLUDED";
      iconName = "check_circle";
      break;
    case 'exclude':
    case 'excluded':
      chipClasses = "bg-error-container/30 text-error border-error/20";
      label = "EXCLUDED";
      iconName = "cancel";
      break;
    case 'flagged':
    case 'flag':
      chipClasses = "bg-tertiary-fixed/30 text-tertiary border-tertiary/20";
      label = "FLAGGED";
      iconName = "flag";
      break;
    case 'undecided':
    case 'new':
      chipClasses = "bg-surface-variant text-on-surface-variant border-outline-variant/30";
      label = "NOT REVIEWED";
      iconName = "pending";
      break;
    default:
      chipClasses = "bg-surface-variant text-on-surface-variant border-outline-variant/30";
      label = "NOT REVIEWED";
      iconName = "pending";
  }

  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-label-caps text-[10px] tracking-wider font-bold border transition-colors select-none ${chipClasses} ${className}`}>
      <span className="material-symbols-outlined text-[12px]" style={{ fontVariationSettings: "'FILL' 1" }}>
        {iconName}
      </span>
      <span>{label}</span>
    </span>
  );
}
