import React, { useRef } from 'react';
import ElevatedButton from '../components/ui/ElevatedButton';
import MetricStatCard from '../components/ui/MetricStatCard';
import { useConfetti } from '../hooks/useConfetti';

/**
 * Celebratory screen shown when all studies in a batch have been screened.
 */
export default function CompletionScreen({
  batch,
  onGoBack,
  onReviewDecisions,
  onResetBatch,
}) {
  const { title, studies } = batch;
  const canvasRef = useRef(null);

  // Trigger decoupled canvas animation hook
  useConfetti(canvasRef);

  // Statistics Computations
  const totalCount = studies.length;
  const includedCount = studies.filter(s => s.status === 'include').length;
  const excludedCount = studies.filter(s => s.status === 'exclude').length;
  const flaggedCount = studies.filter(s => s.status === 'flagged').length;

  const getPercentage = (count) => (totalCount > 0 ? ((count / totalCount) * 100).toFixed(1) : '0.0');

  const handleReset = async () => {
    if (window.confirm(`Are you sure you want to reset all decisions in '${title}' and start screening again?`)) {
      await onResetBatch();
      onReviewDecisions();
    }
  };

  return (
    <div className="bg-background text-on-surface flex min-h-screen overflow-hidden selection:bg-primary-fixed-dim selection:text-on-primary-fixed relative w-full items-center justify-center">
      <canvas ref={canvasRef} className="confetti-canvas absolute inset-0 w-full h-full pointer-events-none z-0" />

      <main className="max-w-[720px] w-full mx-container-padding bg-white rounded-[2rem] shadow-2xl border border-outline-variant/40 p-8 sm:p-12 flex flex-col items-center text-center relative overflow-hidden transition-all duration-500 hover:scale-[1.005] z-10">
        
        <div className="absolute -top-24 -right-24 w-64 h-64 bg-primary-container/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-secondary-container/20 rounded-full blur-3xl pointer-events-none" />

        <div className="w-20 h-20 bg-secondary-container/40 text-secondary rounded-full flex items-center justify-center mb-6 shadow-sm border-4 border-white animate-bounce">
          <span className="material-symbols-outlined !text-4xl" style={{ fontVariationSettings: "'FILL' 1" }}>
            celebration
          </span>
        </div>

        <h2 className="font-display-title text-display-title text-on-surface font-black mb-2 tracking-tight">
          All Studies Screened!
        </h2>
        <p className="font-metadata text-on-surface-variant mb-10 max-w-md text-sm">
          Batch: <span className="font-bold text-on-surface">{title}</span> — You've successfully processed <span className="font-bold text-primary">{totalCount} of {totalCount}</span> studies in this segment.
        </p>

        {/* Modular Metrics Grid */}
        <div className="w-full grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
          <MetricStatCard 
            icon="check_circle" 
            label="Included" 
            count={includedCount} 
            percentage={getPercentage(includedCount)} 
            colorClass="text-secondary" 
          />
          <MetricStatCard 
            icon="cancel" 
            label="Excluded" 
            count={excludedCount} 
            percentage={getPercentage(excludedCount)} 
            colorClass="text-error" 
          />
          <MetricStatCard 
            icon="flag" 
            label="Flagged" 
            count={flaggedCount} 
            percentage={getPercentage(flaggedCount)} 
            colorClass="text-tertiary" 
          />
        </div>

        {/* Action Controls */}
        <div className="flex flex-col sm:flex-row gap-3 w-full justify-center items-center">
          <ElevatedButton
            variant="primary"
            onClick={onGoBack}
            icon="dashboard"
            className="w-full sm:w-auto min-w-[180px] justify-center"
          >
            Back to Dashboard
          </ElevatedButton>

          <ElevatedButton
            variant="neutral"
            onClick={onReviewDecisions}
            icon="visibility"
            className="w-full sm:w-auto min-w-[180px] justify-center"
          >
            Review Decisions
          </ElevatedButton>
        </div>

        <button
          onClick={handleReset}
          className="mt-8 text-xs font-label-caps text-error hover:underline uppercase tracking-wider font-semibold"
        >
          Reset Batch Decisions
        </button>
      </main>
    </div>
  );
}