import React from 'react';

/**
 * PaperViewer renders the core article layout container for the active target document.
 */
export function PaperViewer({ study }) {
  if (!study) {
    return (
      <div className="text-center py-24 text-on-surface-variant/60">
        <span className="material-symbols-outlined text-[64px] mb-4">description</span>
        <h3 className="text-lg font-bold">No study selected</h3>
        <p className="text-sm">Select a study from the sidebar list to begin screening.</p>
      </div>
    );
  }

  return (
    <div className="max-w-content-max-width w-full mx-auto">
      <article className="bg-white p-8 sm:p-10 rounded-2xl border border-outline-variant/30 shadow-sm transition-all duration-300 hover:shadow-md">
        <header className="mb-8">
          <h1 className="font-display-title text-[32px] sm:text-[36px] leading-[1.15] text-on-surface font-extrabold tracking-tight mb-4">
            {study.title}
          </h1>
          <div className="flex flex-wrap items-center gap-3 text-on-surface-variant/80 font-metadata text-xs">
            <span className="font-semibold">{study.authors}</span>
            <span className="text-outline-variant/60">•</span>
            <span>{study.year}</span>
            <span className="text-outline-variant/60">•</span>
            <span className="bg-surface-container px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider text-on-surface-variant">
              Clinical Trial
            </span>
          </div>
        </header>

        <div>
          <h3 className="font-label-caps text-[11px] font-extrabold text-primary tracking-widest mb-3">
            ABSTRACT
          </h3>
          <p className="font-abstract-text text-base text-on-surface leading-[1.65]">
            {study.abstract}
          </p>
        </div>
      </article>

      <div className="mt-8 flex justify-center items-center gap-10 opacity-40">
        <div className="flex items-center gap-2">
          <span className="keyboard-badge shadow-sm">←</span>
          <span className="text-[10px] font-label-caps font-bold tracking-wider uppercase">Previous</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="keyboard-badge shadow-sm">→</span>
          <span className="text-[10px] font-label-caps font-bold tracking-wider uppercase">Next</span>
        </div>
      </div>
    </div>
  );
}
