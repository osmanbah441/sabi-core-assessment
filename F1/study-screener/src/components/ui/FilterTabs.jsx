import React from 'react';

// ==========================================
// NEW MODULAR SUB-COMPONENTS
// ==========================================
/**
 * FilterTabs renders the selection chips to slice studies by status.
 */
export function FilterTabs({ activeFilter, onFilterChange }) {
  const tabs = [
    { key: 'all', label: 'All' },
    { key: 'undecided', label: 'New' },
    { key: 'include', label: 'Inc' },
    { key: 'exclude', label: 'Exc' },
    { key: 'flagged', label: 'Flag' },
  ];

  return (
    <div className="p-2 border-b border-outline-variant/20 bg-surface-bright/50 flex flex-wrap gap-1">
      {tabs.map((chip) => (
        <button
          key={chip.key}
          onClick={() => onFilterChange(chip.key)}
          className={`px-2.5 py-1 rounded-md font-label-caps text-[9px] font-bold border tracking-wider transition-all duration-200 uppercase ${activeFilter === chip.key
              ? 'bg-primary text-on-primary border-primary shadow-sm'
              : 'bg-white text-on-surface-variant border-outline-variant/40 hover:bg-surface-container'}`}
        >
          {chip.label}
        </button>
      ))}
    </div>
  );
}
