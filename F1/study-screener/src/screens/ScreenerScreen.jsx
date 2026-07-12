import React, { useState, useEffect, useRef } from 'react';
import ProgressIndicator from '../components/ui/ProgressIndicator';
import ElevatedButton from '../components/ui/ElevatedButton';
import SearchBar from '../components/ui/SearchBar'; 
import { FilterTabs } from '../components/ui/FilterTabs';
import { PaperViewer } from '../components/ui/PaperViewer';
import { StudyListTile } from '../components/ui/StudyListTile';
import { ScreenerHeader } from '../components/ui/ScreenerHeader';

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
    if (studies?.length > 0 && !selectedId) {
      setSelectedId(studies[0].id);
    }
  }, [studies, selectedId]);

  const totalCount = studies.length;
  const includedCount = studies.filter(s => s.status === 'include').length;
  const excludedCount = studies.filter(s => s.status === 'exclude').length;
  const flaggedCount = studies.filter(s => s.status === 'flagged').length;
  const reviewedCount = includedCount + excludedCount + flaggedCount;

  const filteredStudies = studies.filter((study) => {
    const matchesSearch =
      study.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      study.authors.toLowerCase().includes(searchQuery.toLowerCase());
    
    return filterStatus === 'all' ? matchesSearch : matchesSearch && study.status === filterStatus;
  });

  const currentStudyIndex = filteredStudies.findIndex(s => s.id === selectedId);
  const currentStudy = filteredStudies[currentStudyIndex] || studies.find(s => s.id === selectedId);

  useEffect(() => {
    if (activeItemRef.current && sidebarContainerRef.current) {
      activeItemRef.current.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }, [selectedId]);

  const handleDecision = async (status) => {
    if (!currentStudy) return;
    await onUpdateStatus(currentStudy.id, status);

    const listToSearch = filteredStudies.length > 0 ? filteredStudies : studies;
    const currentIdx = listToSearch.findIndex((s) => s.id === currentStudy.id);
    let nextStudy = listToSearch.slice(currentIdx + 1).find(s => s.status === 'undecided') 
      || listToSearch.slice(0, currentIdx).find(s => s.status === 'undecided');
    
    if (!nextStudy && listToSearch.length > 1) {
      nextStudy = listToSearch[(currentIdx + 1) % listToSearch.length];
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
        setSelectedId(listToSearch[Math.min(currentIdx + 1, listToSearch.length - 1)].id);
      } 
      else if (e.key === 'ArrowUp' || key === 'k') {
        e.preventDefault();
        setSelectedId(listToSearch[Math.max(currentIdx - 1, 0)].id);
      } 
      else if (e.key === 'ArrowRight' || key === 'l') {
        e.preventDefault();
        setSelectedId(listToSearch[(currentIdx + 1) % listToSearch.length].id);
      } 
      else if (e.key === 'ArrowLeft' || key === 'h') {
        e.preventDefault();
        setSelectedId(listToSearch[(currentIdx - 1 + listToSearch.length) % listToSearch.length].id);
      }
      else if (key === 'i' || e.key === 'Enter') { e.preventDefault(); handleDecision('include'); } 
      else if (key === 'e') { e.preventDefault(); handleDecision('exclude'); } 
      else if (key === 'f') { e.preventDefault(); handleDecision('flagged'); }
      else if (key === 'u') { e.preventDefault(); handleDecision('undecided'); }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedId, filteredStudies, studies]);

  const handleResetBatch = async () => {
    if (window.confirm(`Reset all studies in '${title}' back to Not Reviewed?`)) {
      await onResetBatch();
      if (studies.length > 0) setSelectedId(studies[0].id);
    }
  };

  return (
    <div className="bg-surface min-h-screen text-on-surface flex overflow-hidden relative">
      
      {/* Sidebar Navigation Panel - HIDDEN ON MOBILE */}
      <aside className="hidden md:flex fixed top-0 left-0 bottom-0 w-[320px] bg-white border-r border-outline-variant/30 z-30 flex-col shadow-sm">
        <div className="p-2 border-b border-outline-variant/20">
          <SearchBar value={searchQuery} onChange={setSearchQuery} />
        </div>

        <FilterTabs activeFilter={filterStatus} onFilterChange={setFilterStatus} />

        <div ref={sidebarContainerRef} className="flex-1 overflow-y-auto divide-y divide-outline-variant/20">
          {filteredStudies.length > 0 ? (
            filteredStudies.map((study) => {
              const isSelected = study.id === selectedId;
              return (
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
      </aside>

      {/* Primary Workspace */}
      <main className="w-full md:pl-[320px] pt-1 h-screen flex-1 flex flex-col overflow-hidden relative">
        <ScreenerHeader 
          title={title}
          reviewedCount={reviewedCount}
          totalCount={totalCount}
          includedCount={includedCount}
          excludedCount={excludedCount}
          flaggedCount={flaggedCount}
          currentStudy={currentStudy}
          onGoBack={onGoBack}
          onReset={handleResetBatch}
        />

        <div className="flex-1 overflow-y-auto px-container-padding pt-6 pb-36 flex justify-center">
          <PaperViewer study={currentStudy} />
        </div>

        {/* Action Triggers Footer */}
        <footer className="fixed bottom-0 right-0 left-0 md:left-[320px] bg-surface-bright/80 backdrop-blur-md border-t border-outline-variant/30 py-5 px-container-padding flex justify-center gap-4 z-40 items-center shadow-lg">
          <ElevatedButton variant="success" onClick={() => handleDecision('include')} icon="check_circle" disabled={!currentStudy} className="flex-1 max-w-[180px]">INCLUDE</ElevatedButton>
          <ElevatedButton variant="error" onClick={() => handleDecision('exclude')} icon="cancel" disabled={!currentStudy} className="flex-1 max-w-[180px]">EXCLUDE</ElevatedButton>
          <ElevatedButton variant="warning" onClick={() => handleDecision('flagged')} icon="flag" disabled={!currentStudy} className="flex-1 max-w-[180px]">FLAG</ElevatedButton>
          {currentStudy?.status !== 'undecided' && (
            <ElevatedButton variant="ghost" onClick={() => handleDecision('undecided')} icon="undo" className="text-on-surface-variant">Reset Status</ElevatedButton>
          )}
        </footer>
      </main>
    </div>
  );
}