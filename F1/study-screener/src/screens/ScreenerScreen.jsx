import React, { useState, useEffect, useRef } from 'react';
import ProgressIndicator from '../components/ui/ProgressIndicator';
import ElevatedButton from '../components/ui/ElevatedButton';
import SearchBar from '../components/ui/SearchBar'; // Reusing your shared SearchBar component
import { ProgressSummary } from '../components/ui/ProgressSummary';
import { FilterTabs } from '../components/ui/FilterTabs';
import { PaperViewer } from '../components/ui/PaperViewer';
import { StudyListTile } from '../components/ui/StudyListTile';

StudyListTile.displayName = 'StudyListTile';



export default function ScreenerScreen({
  batch,
  onUpdateStatus,
  onGoBack,
  onBatchComplete,
  onResetBatch,
}) {
  const { title, studies } = batch;

  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedId, setSelectedId] = useState('');
  
  const sidebarContainerRef = useRef(null);
  const activeItemRef = useRef(null);

  useEffect(() => {
    if (studies && studies.length > 0 && !selectedId) {
      setSelectedId(studies[0].id);
    }
  }, [studies, selectedId]);

  const totalCount = studies.length;
  const includedCount = studies.filter((s) => s.status === 'include').length;
  const excludedCount = studies.filter((s) => s.status === 'exclude').length;
  const flaggedCount = studies.filter((s) => s.status === 'flagged').length;
  const reviewedCount = includedCount + excludedCount + flaggedCount;

  const filteredStudies = studies.filter((study) => {
    const matchesSearch =
      study.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      study.authors.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (filterStatus === 'all') return matchesSearch;
    return matchesSearch && study.status === filterStatus;
  });

  const currentStudyIndex = filteredStudies.findIndex(s => s.id === selectedId);
  const currentStudy = filteredStudies[currentStudyIndex] || studies.find(s => s.id === selectedId);

  useEffect(() => {
    if (activeItemRef.current && sidebarContainerRef.current) {
      const activeEl = activeItemRef.current;
      const containerEl = sidebarContainerRef.current;
      
      const activeRect = activeEl.getBoundingClientRect();
      const containerRect = containerEl.getBoundingClientRect();
      
      if (activeRect.top < containerRect.top) {
        containerEl.scrollTop -= (containerRect.top - activeRect.top + 16);
      } else if (activeRect.bottom > containerRect.bottom) {
        containerEl.scrollTop += (activeRect.bottom - containerRect.bottom + 16);
      }
    }
  }, [selectedId]);

  const handleDecision = async (status) => {
    if (!currentStudy) return;

    await onUpdateStatus(currentStudy.id, status);

    const listToSearch = filteredStudies.length > 0 ? filteredStudies : studies;
    const currentIdx = listToSearch.findIndex((s) => s.id === currentStudy.id);
    
    let nextStudy = null;
    
    for (let i = currentIdx + 1; i < listToSearch.length; i++) {
      if (listToSearch[i].status === 'undecided') {
        nextStudy = listToSearch[i];
        break;
      }
    }
    
    if (!nextStudy) {
      for (let i = 0; i < currentIdx; i++) {
        if (listToSearch[i].status === 'undecided') {
          nextStudy = listToSearch[i];
          break;
        }
      }
    }

    if (!nextStudy && listToSearch.length > 1) {
      const nextIdx = (currentIdx + 1) % listToSearch.length;
      nextStudy = listToSearch[nextIdx];
    }

    const updatedUndecided = studies.filter(s => s.id !== currentStudy.id && s.status === 'undecided');
    
    if (updatedUndecided.length === 0 && status !== 'undecided') {
      onBatchComplete();
    } else if (nextStudy) {
      setSelectedId(nextStudy.id);
    }
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (document.activeElement.tagName === 'INPUT') {
        if (e.key === 'Enter') document.activeElement.blur();
        return;
      }

      const key = e.key.toLowerCase();
      const listToSearch = filteredStudies.length > 0 ? filteredStudies : studies;
      if (listToSearch.length === 0) return;

      const currentIdx = listToSearch.findIndex((s) => s.id === selectedId);

      if (e.key === 'ArrowDown' || key === 'j') {
        e.preventDefault();
        const nextIdx = Math.min(currentIdx + 1, listToSearch.length - 1);
        if (nextIdx !== -1) setSelectedId(listToSearch[nextIdx].id);
      } 
      else if (e.key === 'ArrowUp' || key === 'k') {
        e.preventDefault();
        const prevIdx = Math.max(currentIdx - 1, 0);
        if (prevIdx !== -1) setSelectedId(listToSearch[prevIdx].id);
      } 
      else if (e.key === 'ArrowRight' || key === 'l') {
        e.preventDefault();
        setSelectedId(listToSearch[(currentIdx + 1) % listToSearch.length].id);
      } 
      else if (e.key === 'ArrowLeft' || key === 'h') {
        e.preventDefault();
        setSelectedId(listToSearch[(currentIdx - 1 + listToSearch.length) % listToSearch.length].id);
      }
      else if (key === 'i' || e.key === 'Enter') {
        e.preventDefault();
        handleDecision('include');
      } 
      else if (key === 'e') {
        e.preventDefault();
        handleDecision('exclude');
      } 
      else if (key === 'f') {
        e.preventDefault();
        handleDecision('flagged');
      }
      else if (key === 'u') {
        e.preventDefault();
        handleDecision('undecided');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedId, filteredStudies, studies]);

  const handleResetBatch = async () => {
    if (window.confirm(`Are you sure you want to reset all studies in '${title}' back to Not Reviewed?`)) {
      await onResetBatch();
      if (studies.length > 0) {
        setSelectedId(studies[0].id);
      }
    }
  };

  return (
    <div className="bg-surface min-h-screen text-on-surface flex overflow-hidden relative">
      {/* Sidebar Navigation Panel */}
      <aside className="fixed top-0 left-0 bottom-0 w-[320px] bg-white border-r border-outline-variant/30 z-30 flex flex-col shadow-sm">
        <div className="p-4 border-b border-outline-variant/30 bg-surface-bright flex flex-col gap-3">
          <button
            onClick={onGoBack}
            className="inline-flex items-center gap-1.5 text-on-surface-variant hover:text-primary transition-colors text-xs font-semibold font-label-caps"
          >
            <span className="material-symbols-outlined text-[16px]">arrow_back</span>
            Back to Dashboard
          </button>
          <div>
            <h2 className="font-metadata text-sm text-on-surface font-bold truncate-2 mb-1" title={title}>
              {title}
            </h2>
            <span className="text-[10px] font-label-caps text-outline uppercase tracking-wider block">
              STUDY BATCH
            </span>
          </div>
        </div>

        <div className="p-2 border-b border-outline-variant/20">
          <SearchBar value={searchQuery} onChange={setSearchQuery} />
        </div>

        {/* 1. FILTER CHIPS BLOCK COMPONENT */}
        <FilterTabs activeFilter={filterStatus} onFilterChange={setFilterStatus} />

        {/* Scrollable Target Documents Feed */}
        <div 
          ref={sidebarContainerRef}
          className="flex-1 overflow-y-auto divide-y divide-outline-variant/20"
        >
          {filteredStudies.length > 0 ? (
            filteredStudies.map((study) => {
              const isSelected = study.id === selectedId;
              return (
                /* 2. SIDEBAR LIST TILE COMPONENT */
                <StudyListTile
                  key={study.id}
                  ref={isSelected ? activeItemRef : null}
                  study={study}
                  isSelected={isSelected}
                  onClick={() => setSelectedId(study.id)}
                />
              );
            })
          ) : (
            <div className="p-8 text-center text-on-surface-variant opacity-60 text-xs">
              <span className="material-symbols-outlined text-2xl mb-2 block">find_in_page</span>
              No studies match filters.
            </div>
          )}
        </div>

        <div className="p-3 border-t border-outline-variant/30 bg-surface-bright flex justify-between items-center">
          <div className="text-[10px] font-label-caps text-outline uppercase tracking-wider">
            {reviewedCount}/{totalCount} SCREENED
          </div>
          <button
            onClick={handleResetBatch}
            className="text-[10px] font-label-caps text-error hover:underline uppercase tracking-wider font-semibold"
          >
            Reset Batch
          </button>
        </div>
      </aside>

      {/* Primary Evaluation Canvas Workspace */}
      <main className="pl-[320px] pt-16 h-screen flex-1 flex flex-col overflow-hidden relative">
        <div className="absolute top-0 right-0 left-0 h-1 z-30 bg-surface-container-low">
          <ProgressIndicator
            value={reviewedCount}
            max={totalCount}
            variant="primary"
            height="h-1"
          />
        </div>

        <ProgressSummary
          reviewedCount={reviewedCount}
          totalCount={totalCount}
          includedCount={includedCount}
          excludedCount={excludedCount}
          flaggedCount={flaggedCount}
          currentStudy={currentStudy}
        />

        <div className="flex-1 overflow-y-auto px-container-padding pt-10 pb-36 flex justify-center">
          <PaperViewer study={currentStudy} />
        </div>

        {/* Global Evaluation Trigger Operations Panel */}
        <footer className="fixed bottom-0 right-0 left-[320px] bg-surface-bright/80 backdrop-blur-md border-t border-outline-variant/30 py-5 px-container-padding flex justify-center gap-4 z-40 items-center shadow-lg">
          <ElevatedButton
            variant="success"
            onClick={() => handleDecision('include')}
            icon="check_circle"
            shortcut="I / Enter"
            disabled={!currentStudy}
            className="flex-1 max-w-[180px]"
          >
            INCLUDE
          </ElevatedButton>
          
          <ElevatedButton
            variant="error"
            onClick={() => handleDecision('exclude')}
            icon="cancel"
            shortcut="E"
            disabled={!currentStudy}
            className="flex-1 max-w-[180px]"
          >
            EXCLUDE
          </ElevatedButton>
          
          <ElevatedButton
            variant="warning"
            onClick={() => handleDecision('flagged')}
            icon="flag"
            shortcut="F"
            disabled={!currentStudy}
            className="flex-1 max-w-[180px]"
          >
            FLAG
          </ElevatedButton>

          {currentStudy && currentStudy.status !== 'undecided' && (
            <ElevatedButton
              variant="ghost"
              onClick={() => handleDecision('undecided')}
              icon="undo"
              shortcut="U"
              className="text-on-surface-variant"
            >
              Reset Status
            </ElevatedButton>
          )}
        </footer>
      </main>
    </div>
  );
}