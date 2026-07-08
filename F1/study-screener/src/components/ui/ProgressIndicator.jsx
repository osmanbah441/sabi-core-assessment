import React from 'react';

/**
 * Reusable Progress Indicator bar showing completion percentage.
 *
 * @param {Object} props
 * @param {number} props.value - Current progress count (reviewed).
 * @param {number} props.max - Total items count.
 * @param {string} [props.variant] - Active bar color theme: 'primary' | 'secondary' | 'neutral' | 'success'.
 * @param {string} [props.height] - Height of the progress bar (Tailwind height class).
 * @param {boolean} [props.showText] - Shows textual percentage beside or above.
 * @param {string} [props.className] - Additional Tailwind wrapper classes.
 */
export default function ProgressIndicator({
  value = 0,
  max = 100,
  variant = 'primary',
  height = 'h-1.5',
  showText = false,
  className = '',
}) {
  const total = max || 1;
  const percentage = Math.round((Math.max(0, Math.min(value, total)) / total) * 100);

  let barColorClass = "bg-primary";
  switch (variant) {
    case 'primary':
      barColorClass = "bg-primary";
      break;
    case 'secondary':
      barColorClass = "bg-secondary";
      break;
    case 'success':
      barColorClass = "bg-secondary"; // secondary color represents success/include
      break;
    case 'neutral':
      barColorClass = "bg-outline-variant";
      break;
    default:
      barColorClass = "bg-primary";
  }

  return (
    <div className={`w-full ${className}`}>
      {showText && (
        <div className="flex justify-between items-end mb-1.5">
          <span className="font-label-caps text-outline uppercase text-[10px]">Progress</span>
          <span className="font-metadata text-sm text-on-surface font-semibold">{percentage}%</span>
        </div>
      )}
      <div className={`w-full bg-surface-container ${height} rounded-full overflow-hidden`}>
        <div
          className={`${barColorClass} h-full rounded-full transition-all duration-500 ease-out`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
